import { projects } from './projects';
import { drawKnot } from './knot';

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  hour: '2-digit',
  minute: '2-digit',
  timeZoneName: 'short',
});
const showTime = () =>
  (document.querySelector('time').textContent = clock.format(new Date()));
showTime();
setInterval(showTime, 10000);

const dialog = document.querySelector('dialog');
function showProject(project) {
  dialog.querySelector('small').textContent = project.category;
  dialog.querySelector('h2').textContent = project.name;
  const notes = [project.problem, project.approach, project.limit];
  dialog.querySelectorAll('p').forEach((p, i) => (p.textContent = notes[i]));
  dialog.querySelector('a').href = project.url;
  dialog.showModal();
}
dialog.onclick = (event) => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    dialog.close();
};

// Each card has a distinct geometric study built from the same contour.
function study(index) {
  const forms = [
    '<rect x="-59" y="-59" width="118" height="118" rx="19"/>',
    '<ellipse rx="76" ry="36"/>',
    '<path d="M-100 0 Q-50 -120 0 0 T100 0"/>',
    '<path d="M0 -78 82 52 -82 52Z"/>',
  ];
  return Array.from({ length: 30 }, (_, i) => {
    const transform = [
      'rotate(' + i * 2 + ') scale(' + (1 - i * 0.023) + ')',
      'translate(0 ' + (i - 15) * 3 + ') rotate(-26)',
      'rotate(' + i * 6 + ')',
      'rotate(' + i * 3 + ') scale(' + (1 - i * 0.025) + ')',
    ][index];
    return '<g transform="' + transform + '">' + forms[index] + '</g>';
  }).join('');
}

projects.forEach((project, i) => {
  const card = document.createElement('button');
  card.className = 'card';
  card.setAttribute('aria-label', 'Read about ' + project.name);
  card.innerHTML = `
    <svg class="study" viewBox="-110 -110 220 220" aria-hidden="true">${study(i % 4)}</svg>
    <small class="mono">0${i + 1} / ${project.category}</small>
    <strong>${project.name} <svg><use href="#arrow"/></svg></strong>
    <span>${project.summary}</span>
    <em>${project.stack.join('  ·  ')}</em>`;
  card.onclick = () => showProject(project);
  document.querySelector('.grid').append(card);
});
drawKnot(
  document.querySelector('canvas'),
  document.querySelector('figure button'),
);
