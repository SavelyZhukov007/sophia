/* NailMaster Pro: навигация и выбор желаемого визита; без форм, хранения и отправок. */
'use strict';
const menuButton = document.querySelector('.burger');
const menu = document.querySelector('#site-nav');
function closeMenu() {
  menuButton?.setAttribute('aria-expanded', 'false');
  menu?.classList.remove('open');
}
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
});
menu?.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { closeMenu(); menuButton?.focus(); }
});

/* An ephemeral visit planner: no submission, requests, cookies or persistent storage. */
(() => {
  const widget = document.querySelector('[data-booking-widget]');
  if (!widget) return;
  const services = {
    gel: 'Маникюр + покрытие гель-лаком',
    complex: 'Снятие + маникюр + покрытие',
    design: 'Дизайн'
  };
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date()).split('-').map(Number);
  const today = new Date(Date.UTC(year, month - 1, day));
  const lastDay = new Date(today); lastDay.setUTCDate(lastDay.getUTCDate() + 89);
  const startMonth = year * 12 + month - 1;
  const lastMonth = lastDay.getUTCFullYear() * 12 + lastDay.getUTCMonth();
  let displayedMonth = startMonth;
  const state = { service: null, date: null, time: null };
  const serviceButtons = [...widget.querySelectorAll('[data-service-choice]')];
  const timeButtons = [...widget.querySelectorAll('[data-time-choice]')];
  const previous = widget.querySelector('[data-month-prev]');
  const next = widget.querySelector('[data-month-next]');
  const days = widget.querySelector('[data-calendar-days]');
  const monthLabel = widget.querySelector('[data-calendar-month]');
  const longDate = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'
  });
  const iso = date => [date.getUTCFullYear(), String(date.getUTCMonth()+1).padStart(2,'0'), String(date.getUTCDate()).padStart(2,'0')].join('-');
  const fromIso = value => new Date(value + 'T00:00:00Z');
  function calendar() {
    const y = Math.floor(displayedMonth / 12), m = displayedMonth % 12;
    monthLabel.textContent = new Intl.DateTimeFormat('ru-RU', { timeZone:'UTC', month:'long', year:'numeric' }).format(new Date(Date.UTC(y,m,1)));
    previous.disabled = !state.service || displayedMonth <= startMonth;
    next.disabled = !state.service || displayedMonth >= lastMonth;
    days.replaceChildren();
    const offset = (new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7;
    for (let i=0;i<offset;i++) { const blank=document.createElement('span');blank.className='calendar-blank';blank.setAttribute('aria-hidden','true');days.append(blank); }
    const count = new Date(Date.UTC(y,m+1,0)).getUTCDate();
    for (let d=1;d<=count;d++) {
      const date=new Date(Date.UTC(y,m,d)), value=iso(date), button=document.createElement('button');
      button.type='button';button.className='calendar-day';button.textContent=String(d);button.dataset.date=value;
      button.setAttribute('aria-label',longDate.format(date));button.setAttribute('aria-pressed',String(state.date===value));
      button.disabled = !state.service || date<today || date>lastDay;
      if (value===iso(today)) button.classList.add('is-today');
      days.append(button);
    }
  }
  function summary() {
    widget.querySelector('[data-summary-service]').textContent = services[state.service] || 'Пока не выбрана';
    widget.querySelector('[data-summary-date]').textContent = state.date ? longDate.format(fromIso(state.date)) : 'Пока не выбрана';
    widget.querySelector('[data-summary-time]').textContent = state.time || 'Пока не выбрано';
    const complete = Boolean(state.service && state.date && state.time);
    widget.querySelector('[data-booking-final]').hidden = !complete;
    widget.querySelector('[data-booking-pending]').hidden = complete;
    widget.querySelector('[data-calendar-hint]').textContent = state.service ? 'Выберите желаемый день. Прошедшие даты недоступны.' : 'Сначала выберите услугу выше.';
    widget.querySelector('[data-time-hint]').textContent = state.date ? 'Желаемое начало — ' + longDate.format(fromIso(state.date)) + '.' : 'Выберите дату, чтобы указать желаемое начало.';
    timeButtons.forEach(b=>{b.disabled=!state.date;b.setAttribute('aria-pressed',String(b.dataset.timeChoice===state.time));});
    widget.querySelector('[data-booking-live]').textContent = complete ? 'План готов: '+services[state.service]+', '+longDate.format(fromIso(state.date))+', '+state.time+'. Позвоните для подтверждения.' : 'Выбор обновлён. '+(state.service ? 'Услуга выбрана. ' : '')+(state.date ? 'Дата выбрана. ' : '');
  }
  serviceButtons.forEach(button=>button.addEventListener('click',()=>{
    state.service=button.dataset.serviceChoice;
    serviceButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    calendar();summary();
  }));
  days.addEventListener('click',event=>{
    const button=event.target.closest('[data-date]');
    if (!button || button.disabled) return;
    state.date=button.dataset.date;state.time=null;
    calendar();summary();
    days.querySelector('[data-date="'+state.date+'"]').focus({preventScroll:true});
  });
  previous.addEventListener('click',()=>{if(displayedMonth>startMonth){displayedMonth--;calendar();}});
  next.addEventListener('click',()=>{if(displayedMonth<lastMonth){displayedMonth++;calendar();}});
  timeButtons.forEach(button=>button.addEventListener('click',()=>{
    if (!state.date) return;
    state.time=button.dataset.timeChoice;summary();
  }));
  widget.querySelector('[data-booking-reset]').addEventListener('click',()=>{
    state.service=null;state.date=null;state.time=null;displayedMonth=startMonth;
    serviceButtons.forEach(b=>b.setAttribute('aria-pressed','false'));
    calendar();summary();serviceButtons[0].focus({preventScroll:true});
  });
  calendar();summary();widget.hidden=false;
})();

/* Course navigation follows the visible stage, with no persisted progress. */
(() => {
  const links=[...document.querySelectorAll('.syllabus-list a')];
  if (!links.length) return;
  function activate(id) {
    links.forEach(link=>{
      if(link.getAttribute('href')==='#'+id)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  activate(location.hash.slice(1) || links[0].getAttribute('href').slice(1));
  links.forEach(link=>link.addEventListener('click',()=>activate(link.getAttribute('href').slice(1))));
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      const entry=entries.find(item=>item.isIntersecting);
      if(entry)activate(entry.target.id);
    },{rootMargin:'-10% 0px -65% 0px',threshold:0});
    document.querySelectorAll('.stage-card[id]').forEach(section=>observer.observe(section));
  }
})();
