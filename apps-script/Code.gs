// Bind this script to the native Google Sheets copy of the 2027–28 responses.
const CYCLE = '2027-28';
const REVIEW_TAB = 'Reviews 2027-28';
const REVIEW_HEAD = [
  'Timestamp', 'Reviewer', 'Applicant Row', 'Applicant Name', 'Department',
  'Total (0-100)', 'Recommendation', 'Comments', 'Q1 Score', 'Q2 Score', 'Q3 Score',
  'Q4 Score', 'Q5 Score', 'Q6 Score', 'Q7 Score', 'Q8 Score', 'Submission ID'
];
const WEIGHTS = [8, 14, 14, 12, 14, 16, 12, 10];
const SECTIONS = {
  'Project Title': 'Project Title', 'Keywords': 'Keywords',
  'Project Description': 'Project Description', 'Mentorship Philosophy': 'Mentorship Philosophy',
  'Student Recruitment': 'Student Recruitment', 'Preferred Qualifications': 'Preferred Qualifications',
  'Required Qualifications': 'Required Qualifications', 'Skills Acquired': 'Student Skillsets Gained'
};
const DETAIL_COLUMNS = {
  'Username': 'Email', 'First Name': 'First Name', 'Last Name': 'Last Name', 'Pronouns': 'Pronouns',
  'Department/Program': 'Department', 'Rank': 'Rank',
  'Is this a new project or continued work on an existing project?': 'Project Status',
  'How long are you requesting to work with student scholar?': 'Duration',
  'Type of Project': 'Project Type', 'Does this project require IRB approval': 'IRB Required',
  'Please submit proof of IRB Approval or provide a statement of intention to submit if not approved/submitted yet': 'IRB Documentation'
};
function norm_(s) {
  return String(s).normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
}
function key_(last, first) {
  if (!norm_(last) || !norm_(first)) throw Error('Missing applicant name.');
  return JSON.stringify([norm_(last), norm_(first)]);
}
function roster_(book) {
  const sheets = new Map();
  book.getSheets().forEach(s => {
    const title = norm_(s.getName());
    if (sheets.has(title)) throw Error('Ambiguous tab name.');
    sheets.set(title, s);
  });
  function read(title) {
    const tab = sheets.get(norm_(title));
    if (!tab) throw Error('Missing tab: ' + title);
    const [header, ...rows] = tab.getDataRange().getDisplayValues();
    const headers = header.map(norm_);
    const index = name => {
      const i = headers.indexOf(norm_(name));
      if (i < 0 || headers.lastIndexOf(norm_(name)) !== i) throw Error('Check the ' + title + ' header: ' + name);
      return i;
    };
    return { headers, index, rows };
  }
  const details = read('Applicant Details');
  const columns = Object.entries(DETAIL_COLUMNS).map(([source, target]) => [details.index(source), target]);
  const people = new Map(), emails = new Set();
  details.rows.forEach((row, i) => {
    if (!row.some(v => v.trim())) return;
    const person = {row: i + 2};
    columns.forEach(([col, field]) => { person[field] = row[col]; });
    const key = key_(person['Last Name'], person['First Name']);
    person.applicantKey = norm_(person.Email);
    if (!person.applicantKey || emails.has(person.applicantKey) || people.has(key)) throw Error('Duplicate or missing applicant identity.');
    emails.add(person.applicantKey);
    person['Applicant Name'] = person['Last Name'].trim() + ', ' + person['First Name'].trim();
    people.set(key, person);
  });
  if (!people.size) throw Error('The applicant roster is empty.');
  Object.entries(SECTIONS).forEach(([title, field]) => {
    const data = read(title), last = data.index('Last Name'), first = data.index('First Name');
    const answers = data.headers.map((h, i) => h && i !== first && i !== last ? i : -1).filter(i => i >= 0);
    if (answers.length !== 1) throw Error('Check the response column on ' + title);
    const seen = new Set();
    data.rows.forEach(row => {
      if (!row.some(v => v.trim())) return;
      const key = key_(row[last], row[first]);
      if (seen.has(key) || !people.has(key)) throw Error('Unmatched or duplicate applicant on ' + title);
      seen.add(key);
      people.get(key)[field] = row[answers[0]];
    });
    if (seen.size !== people.size) throw Error('An applicant row is missing on ' + title);
  });
  return Array.from(people.values());
}
function reviewSheet_(book) {
  const sheet = book.getSheetByName(REVIEW_TAB);
  const headers = sheet && sheet.getRange(1, 1, 1, REVIEW_HEAD.length).getDisplayValues()[0];
  if (!headers || REVIEW_HEAD.some((v, i) => v !== headers[i])) {
    throw Error('Check the 2027–28 review tab and headers.');
  }
  return sheet;
}
function setup2027() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('BOOK_ID') && props.getProperty('BOOK_ID') !== book.getId()) throw Error('The script is bound to a different workbook.');
  const people = roster_(book);
  if (!book.getSheetByName(REVIEW_TAB)) {
    const sheet = book.insertSheet(REVIEW_TAB);
    sheet.getRange(1, 1, 1, REVIEW_HEAD.length).setValues([REVIEW_HEAD]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  reviewSheet_(book);
  props.setProperty('BOOK_ID', book.getId());
  if (!props.getProperty('APPS_SCRIPT_TOKEN')) props.setProperty('APPS_SCRIPT_TOKEN', Utilities.getUuid() + Utilities.getUuid());
  console.log('Ready for ' + people.length + ' applications in ' + CYCLE + '.');
}
function literal_(v) {
  return /^\s*[=+@-]/.test(v) ? "'" + v : v;
}
function saveReview_(book, body) {
  const uuid = String(body.submissionId || '');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid)) throw Error('Invalid submission ID.');
  if (typeof body.reviewer !== 'string' || !body.reviewer.trim() ||
      typeof body.comments !== 'string' || !['Recommend','Alternate','Do Not Recommend'].includes(body.recommendation)) throw Error('Incomplete review.');
  const scores = WEIGHTS.map((_, i) => (body.scores || {})['Q'+(i+1)]);
  if (scores.some(v => !Number.isInteger(v) || v < 1 || v > 5)) throw Error('All eight scores are required.');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = reviewSheet_(book);
    if (sheet.getLastRow() > 1 && sheet.getRange(2, REVIEW_HEAD.length, sheet.getLastRow()-1, 1)
        .createTextFinder(uuid).matchEntireCell(true).findNext()) return;
    const person = roster_(book).find(p => p.row === body.applicantRow);
    if (!person || person.applicantKey !== body.applicantKey) throw Error('The roster changed. Reopen the application before submitting.');
    const total = scores.reduce((sum, v, i) => sum + v * WEIGHTS[i], 0) / 5;
    sheet.appendRow([new Date(), literal_(body.reviewer.trim()), person.row, literal_(person['Applicant Name']),
      literal_(person.Department), total, body.recommendation, literal_(body.comments), ...scores, uuid]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
}
function doPost(e) {
  let reply;
  try {
    const body = JSON.parse(e.postData.contents);
    const props = PropertiesService.getScriptProperties();
    const token = props.getProperty('APPS_SCRIPT_TOKEN');
    if (!token || body.token !== token || body.cycle !== CYCLE) throw Error('Access or cycle mismatch.');
    const book = SpreadsheetApp.openById(props.getProperty('BOOK_ID'));
    if (body.action === 'applicants') reply = {ok:true, cycle:CYCLE, data:roster_(book)};
    else if (body.action === 'review') {
      saveReview_(book, body);
      reply = {ok:true, cycle:CYCLE};
    } else throw Error('Unknown action.');
  } catch (error) { reply = {ok:false, error:error.message}; }
  return ContentService.createTextOutput(JSON.stringify(reply)).setMimeType(ContentService.MimeType.JSON);
}
