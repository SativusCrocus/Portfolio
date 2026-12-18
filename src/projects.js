export const profile = 'https://github.com/SativusCrocus';
export const email = 'sulaimanbaloguny@gmail.com';

export const projects = [
  {
    name: 'Egress-Lock',
    category: 'Network security',
    stack: ['Go', 'JSON', 'CI'],
    summary: 'Spot new outbound connections in a code review.',
    problem:
      'A dependency update can change which servers an application contacts. That change is hard to find in a package diff.',
    approach:
      'Record observed destinations in a JSON lockfile. Compare the next run against that baseline so reviewers can investigate each new endpoint in Git.',
    limit: 'A capture only covers the paths exercised during that run.',
  },
  {
    name: 'BatchSeal',
    category: 'Payment integrity',
    stack: ['Python', 'Digital signatures'],
    summary: 'Check a payment batch against signed payee history.',
    problem:
      'A payment file can pass format checks even when the bank details of a familiar supplier have changed.',
    approach:
      'Compare the batch locally with a signed history of approved payees. Reviewers can isolate changes before releasing payments.',
    limit:
      'The repository uses synthetic evaluation data. The quality of the approved history matters.',
  },
  {
    name: 'hl7pipe',
    category: 'Health data',
    stack: ['Rust', 'HL7v2', 'FHIR R4'],
    summary: 'Trace a clinical message from receipt to delivery.',
    problem:
      'Accepting an HL7 message locally and delivering it to a remote FHIR server are separate events. Operators need to see both.',
    approach:
      'Receive HL7v2 over MLLP, persist it locally, then map and route the message. The workbench lets engineers inspect fields and follow a delivery through the pipeline.',
    limit:
      'Use synthetic fixtures to evaluate mappings before connecting a clinical system.',
  },
  {
    name: 'Bill-Diff',
    category: 'Invoice analysis',
    stack: ['Browser', 'Local processing'],
    summary: 'Find the exact invoice line behind a price change.',
    problem:
      'The total on a bill can hide a smaller pack size, a new fee or a change in the unit rate.',
    approach:
      'Compare vendor invoices inside the browser. Each flag shows the calculation so the reviewer can trace a difference back to the line that caused it.',
    limit:
      'A flag is a prompt to check the invoice against the supplier agreement.',
  },
].map((project) => ({ ...project, url: profile + '/' + project.name }));
