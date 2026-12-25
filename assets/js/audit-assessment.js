(() => {
  'use strict';

  const form = document.getElementById('aa-form');
  const stages = Array.from(form.querySelectorAll('.aa-stage'));
  const chapters = form.querySelectorAll('.aa-chapters li');
  const progress = document.getElementById('aa-progress');
  const progressText = document.getElementById('aa-progress-text');
  const error = document.getElementById('aa-error');
  const back = document.getElementById('aa-back');
  const next = document.getElementById('aa-next');
  const report = document.getElementById('aa-report');
  const summary = document.getElementById('aa-summary');
  const actions = document.getElementById('aa-actions');
  const actionList = document.getElementById('aa-action-list');
  const answerList = document.getElementById('aa-answer-list');
  const labels = Object.fromEntries(Array.from(report.querySelectorAll('.aa-totals [data-status]'), element => [
    element.dataset.status,
    element.querySelector('dt').textContent,
  ]));
  let currentStage = 0;

  function element(tag, content, className) {
    const node = document.createElement(tag);
    node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function updateProgress() {
    progress.value = Array.from(new FormData(form)).length;
    progressText.textContent = `${progress.value} of ${progress.max} checks answered`;
  }

  function showStage(index, focus = true) {
    currentStage = index;
    stages.forEach((stage, position) => {
      stage.hidden = position !== currentStage;
      chapters[position].removeAttribute('aria-current');
    });
    chapters[index].setAttribute('aria-current', 'step');
    back.disabled = index === 0;
    next.textContent = index === stages.length - 1 ? 'View my summary →' : 'Continue →';
    error.hidden = true;
    if (focus) stages[index].querySelector('h2').focus();
  }

  function showReport() {
    const counts = { ready: 0, 'needs-work': 0, missing: 0, 'not-applicable': 0 };
    const gaps = { missing: [], 'needs-work': [] };
    answerList.replaceChildren();

    for (const stage of stages) {
      const title = stage.querySelector('h2').textContent;
      const section = document.createElement('section');
      const list = document.createElement('ul');
      section.append(element('h4', title), list);

      for (const check of stage.querySelectorAll('.aa-check')) {
        const status = check.querySelector('input:checked').value;
        counts[status] += 1;
        const answer = document.createElement('li');
        const badge = element('span', labels[status], 'aa-status');
        badge.dataset.status = status;
        answer.append(element('span', check.dataset.title), badge);
        list.append(answer);

        if (status in gaps) {
          const gap = document.createElement('li');
          gap.append(
            element('h4', check.dataset.title),
            element('p', `${title} · ${labels[status]}`, 'aa-gap-status'),
            element('p', check.dataset.action),
          );
          gaps[status].push(gap);
        }
      }
      answerList.append(section);
    }

    for (const [status, count] of Object.entries(counts)) {
      document.getElementById(`aa-total-${status}`).textContent = count;
    }
    const gapCount = counts.missing + counts['needs-work'];
    if (gapCount) {
      const label = gapCount === 1 ? 'gap needs' : 'gaps need';
      summary.textContent = `${gapCount} evidence ${label} attention. Start with missing records, then work through evidence that needs updating or is hard to find.`;
    } else if (counts.ready) {
      summary.textContent = 'You marked all applicable checks ready. Try asking a colleague to retrieve a sample of records before your next audit.';
    } else {
      summary.textContent = 'You marked every check as not applicable. Review the evidence areas against the scope of your next audit.';
    }
    const orderedGaps = [...gaps.missing, ...gaps['needs-work']];
    document.getElementById('aa-priorities').hidden = !gapCount;
    document.getElementById('aa-gaps').replaceChildren(
      ...orderedGaps.slice(0, 3).map(gap => element('li', gap.querySelector('h4').textContent)),
    );
    actionList.replaceChildren(...orderedGaps);
    actions.hidden = gapCount === 0;
    form.hidden = true;
    report.hidden = false;
    document.getElementById('aa-report-title').focus();
  }

  form.addEventListener('change', () => {
    updateProgress();
    error.hidden = true;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const unanswered = Array.from(stages[currentStage].querySelectorAll('.aa-check')).find(
      check => !check.querySelector('input:checked'),
    );
    if (unanswered) {
      error.hidden = false;
      error.textContent = 'Choose an answer for each check before continuing.';
      unanswered.querySelector('input').focus();
      return;
    }
    if (currentStage === stages.length - 1) showReport();
    else showStage(currentStage + 1);
  });
  back.addEventListener('click', () => showStage(currentStage - 1));
  document.getElementById('aa-review').addEventListener('click', () => {
    report.hidden = true;
    form.hidden = false;
    showStage(0);
  });

  form.hidden = false;
  showStage(0, false);
  updateProgress();
})();
