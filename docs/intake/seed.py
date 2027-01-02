"""Install missing SmartSpanner downloads, preserving all operator edits."""
import asyncio
from io import BytesIO
from pathlib import Path
from pypdf import PdfReader
from app.database import session_scope
from app.lead_magnets import default_reply, latest, save
from app.workspace import SMARTSPANNER

FILES = {
    "maintenance_guide": "spreadsheets-to-cmms-30-day-guide.pdf",
    "maintenance_workflow": "audit-ready-maintenance-checklist-for-manufacturers.pdf",
    "maintenance_checklist": "audit-ready-maintenance-checklist.pdf",
    "cmms_selection": "CMMS-Vendor-Selection.pdf",
}


async def seed():
    if not SMARTSPANNER:
        raise RuntimeError("Only run in SmartSpanner")
    async with session_scope() as session, session.begin():
        for form, filename in FILES.items():
            if await latest(session, form):
                continue
            data = (Path("/tmp/ss-magnets") / filename).read_bytes()
            if len(data) > 8 * 1024 * 1024 or not PdfReader(BytesIO(data)).pages:
                raise ValueError(filename)
            reply = default_reply(form)
            await save(session, form, reply, data, filename)
            print(form, reply.subject, len(data))


asyncio.run(seed())
