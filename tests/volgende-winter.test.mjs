import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const html = read('dist/index.html');

test('Opheusden keeps its sponsors while the form takes applications for next winter', () => {
  const context = {window:{}};
  vm.runInNewContext(read('dist/edition.js'), context);
  const {activeEdition, applicationEdition} = context.window.IJSBAAN;
  const catalog = JSON.parse(read('server/catalog.json'));
  assert.equal(activeEdition, 'opheusden-2026');
  assert.equal(catalog.edition.id, activeEdition);
  assert.equal(applicationEdition, 'neder-betuwe-2027');
  assert.equal(catalog.applicationEdition.id, applicationEdition);
  assert.equal(html.match(/name="edition" value="([^"]+)"/)[1], applicationEdition);
  assert.deepEqual([...html.matchAll(/class="package-link" [^>]+data-package="(\d+)"/g)].map(m=>m[1]),
    Object.keys(catalog.packages));
});

test('the countdown ends a week before the Christmas holiday at midnight in the Netherlands', () => {
  const dateTime = html.match(/class="ticket-date"><time datetime="([^"]+)"/)[1];
  assert.equal(Date.parse(dateTime), Date.parse('2027-12-25T00:00:00+01:00') - 7 * 86400000);
  const fields = [...html.matchAll(/data-unit="(\w+)"/g)].map(m=>({dataset:{unit:m[1]},nextSibling:{}}));
  const digits = () => fields.map(f => f.textContent).join(' ');
  let now = '2027-12-16T21:59:59Z', refresh;
  const control = {addEventListener() {},querySelectorAll:()=>[]};
  const clock = {querySelectorAll:()=>fields}, reminder = {...control};
  const ticket = {querySelector:s=>({
    'time':{dateTime}, '[role="timer"]':clock, '#calendar-download':reminder
  }[s] || {})};
  const document = {
    hidden:false, getElementById:id=>id==='video'?null:control,
    querySelector:s=>s==='.winter-ticket'?ticket:control,
    addEventListener(event,fn){if(event==='visibilitychange') refresh=fn;}
  };
  class Clock extends Date { static now(){return Date.parse(now);} }
  vm.runInNewContext(read('dist/app.js'),{document,window:control,Date:Clock,matchMedia:()=>control,
    setTimeout(){},clearTimeout(){}});
  assert.equal(digits(),'01 01 00 01');
  assert.equal(fields[0].nextSibling.textContent,'dag');
  now='2027-12-17T22:59:59.600Z'; refresh();
  assert.equal(digits(),'00 00 00 01');
  assert.equal(clock.hidden,false);
  assert.equal(reminder.hidden,false);
  now='2027-12-17T23:00:00Z'; refresh();
  assert.equal(clock.hidden,true);
  assert.equal(reminder.hidden,true);
});
