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

const PRODUCT_META = {
  bridgediff: 'BridgeDiff (£499 reconciliation workshop)',
  ratiobank: 'RatioBank (£299 two-site review)',
  batchseal: 'BatchSeal (Founding Pro — $199/yr proposed)',
  'bill-diff': 'Bill-Diff (£199 supplier invoice review)',
  stackdna: 'StackDNA (£499 cloud egress review)',
  zeroleak: 'ZeroLeak (£199 recurring cost workshop)',
  permitguard: 'PermitGuard (£499 permissions workshop)',
  'arc-assurance': 'ARC Assurance (Agent assurance pilot)',
  threadtelemetry: 'ThreadTelemetry (Robotics research pilot)',
  voidlock: 'VoidLock (Housing team software pilot)',
};

const productSelect = document.getElementById('contact-product');
const contactMail = document.getElementById('contact-mail');
const contactTag = document.getElementById('contact-tag');

function syncContactProduct(slug) {
  const clean = slug && PRODUCT_META[slug] ? slug : '';
  if (productSelect) productSelect.value = clean;
  if (contactTag) {
    if (clean) {
      contactTag.textContent = 'Enquiry tagged: ' + PRODUCT_META[clean];
      contactTag.hidden = false;
    } else {
      contactTag.textContent = '';
      contactTag.hidden = true;
    }
  }
  if (contactMail) {
    if (clean) {
      const label = PRODUCT_META[clean];
      const subject = encodeURIComponent(label + ' — Enquiry');
      const body = encodeURIComponent(
        'Hello,\n\nI would like to discuss ' +
          label +
          '.\n\n(No private payment files, credentials, or personal data attached.)\n',
      );
      contactMail.href =
        'mailto:sulaimanbaloguny@gmail.com?subject=' + subject + '&body=' + body;
    } else {
      contactMail.href = 'mailto:sulaimanbaloguny@gmail.com';
    }
  }
}

function readProductParam() {
  const q = new URLSearchParams(window.location.search).get('product');
  if (q) return q.trim().toLowerCase();
  if (window.location.hash.includes('?')) {
    const hq = new URLSearchParams(window.location.hash.split('?')[1]).get(
      'product',
    );
    if (hq) return hq.trim().toLowerCase();
  }
  return '';
}

const initialProduct = readProductParam();
syncContactProduct(initialProduct);
if (productSelect) {
  productSelect.addEventListener('change', (e) =>
    syncContactProduct(e.target.value),
  );
}
if (initialProduct && window.location.hash.startsWith('#contact')) {
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
}
