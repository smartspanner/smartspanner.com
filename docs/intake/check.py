"""Integration check for an isolated disposable PostgreSQL only."""
import asyncio
import json
import os
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

import httpx
from sqlalchemy import insert, select, text

from app import lead_mail, website_worker
from app.config import Settings
from app.database import create_engine, leads, magnet_versions, metadata, session_scope
from app.website_forms import NOTICE
from intake import app


async def check():
    assert os.environ["MARKT_WORKSPACE"] == "smartspanner" and "DATABASE_URL" not in os.environ
    port = 5432
    url = f"postgresql+asyncpg://postgres@127.0.0.1:{port}/markt_smartspanner"
    os.environ["DATABASE_URL"] = url.replace("postgres@", "smartspanner_intake@")
    settings = Settings(database_url=url, website_export_enabled=True, hubspot_service_key="mock",
                        lead_host="mock", lead_sender="from@example.org", lead_recipient="sales@example.org",
                        lead_username="mock", lead_password="mock")
    engine = create_engine(settings)
    version = str(uuid4())
    async with engine.begin() as conn:
        await conn.run_sync(metadata.create_all)
        if not await conn.scalar(text("SELECT 1 FROM pg_roles WHERE rolname='smartspanner_intake'")):
            await conn.execute(text("CREATE ROLE smartspanner_intake LOGIN"))
        for grant in Path(__file__).with_name("grants.sql").read_text().split(";"):
            if grant.strip():
                await conn.execute(text(grant))
        await conn.execute(insert(magnet_versions).values(id=version, form="maintenance_guide",
            filename="guide.pdf", pdf=b"%PDF-test", subject="Guide", body="Hi {{first_name}}"))
    await engine.dispose()
    origin = "https://www.smartspanner.com"
    path = "/api/website/forms"
    fields = dict(firstname="A", email=f"{uuid4()}@example.org")
    data = dict(form="demo_request", id=str(uuid4()), fields=fields, page=origin+"/book-a-demo/")
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="https://test",
                                 headers={"Origin": origin}) as client:
        for route in ["/api/contacts", "/docs", "/openapi.json"]:
            assert (await client.get(route)).status_code == 404
        assert (await client.post(path, json=data, headers={"Origin": "https://example.org"})).status_code == 403
        assert (await client.post(path, json=dict(data, marketing=True))).status_code == 422
        assert (await client.post(path, json=dict(data, form="customer_survey"))).status_code == 422
        assert (await client.post(path, json=dict(data, form="cmms_selection"))).status_code == 503
        for _ in range(2):
            assert (await client.post(path, json=data)).status_code == 202
        data.update(form="maintenance_guide", id=str(uuid4()))
        result = await client.post(path, json=data)
        assert result.json()["pdf_version"] == version
        assert (await client.get("/api/lead-magnets/pdf/"+version)).content == b"%PDF-test"
        async with session_scope(settings) as session:
            exports = []

            def hubspot(request):
                if request.method == "GET":
                    return httpx.Response(404)
                assert request.method == "POST"
                exports.append(json.loads(request.content))
                return httpx.Response(201, json={"id": "123"})

            offline = httpx.AsyncClient(base_url="https://test", transport=httpx.MockTransport(hubspot))
            with patch.object(httpx, "AsyncClient", return_value=offline):
                await website_worker.process_website(session, settings)
                assert not exports
                data.update(id=str(uuid4()), form="cmms_assessment", marketing=True, notice=NOTICE)
                assert (await client.post(path, json=data)).status_code == 202
                await website_worker.process_website(session, settings)
                assert exports == [{"properties": {"email": fields["email"]}}]
            with patch.object(lead_mail, "send") as send:
                for _ in range(5):
                    await lead_mail.deliver_next(session, settings)
                messages = [call.args[0] for call in send.call_args_list]
                assert len(messages) == 4
                assert sum(m["To"] == settings.lead_recipient for m in messages) == 3
                pdf, = [m for m in messages if m["To"] == fields["email"]]
                assert next(pdf.iter_attachments()).get_payload(decode=True) == b"%PDF-test"
            assert await session.scalar(select(leads.c.activity_count).where(leads.c.email == fields["email"])) == 3
    print("Passed: restricted routes, consent, deduplication, contact, sales alerts, PDF and export")


asyncio.run(check())
