// =========================
//  Utilidades simples
// =========================
const $  = (s, c=document)=>c.querySelector(s);
const $$ = (s, c=document)=>Array.from(c.querySelectorAll(s));

function ensureToastContainer(){
  let c = document.querySelector('.toast-container');
  if (!c){ c = document.createElement('div'); c.className='toast-container'; document.body.appendChild(c); }
  return c;
}
function showToast(msg, type='success', ms=2800){
  const c = ensureToastContainer();
  const t = document.createElement('div');
  t.className = 'toast' + (type === 'error' ? ' toast--error' : '');
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(()=>{ t.style.opacity = '0'; t.style.transition='opacity .25s'; }, ms-250);
  setTimeout(()=> t.remove(), ms);
}
const YEAR = new Date().getFullYear();
$('#year') && ($('#year').textContent = YEAR);

// =========================
//  Gestión de sesión simulada
// =========================
let CURRENT_USER = null;

function toggleSession(user){
  const accessSection = $('#access');
  const navLoginLink  = $('#nav-login-link');
  const logoutNav     = $('#logoutNav');
  const who           = $('#who');
  const sessionBar    = $('#sessionBar');

  if (user){
    sessionBar?.classList.remove('hidden');
    if (who) who.textContent = user.name || user.email || 'Usuario';
    accessSection?.classList.add('hidden');
    navLoginLink?.classList.add('hidden');
    logoutNav?.classList.remove('hidden');
  } else {
    sessionBar?.classList.add('hidden');
    navLoginLink?.classList.remove('hidden');
    logoutNav?.classList.add('hidden');
    accessSection?.classList.remove('hidden');
  }
}

// Simular inicio de sesión
$('#signinForm')?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const email = $('#inEmail')?.value.trim();
  const pass  = $('#inPass')?.value.trim();
  if (!email || !pass) return showToast('Completa todos los campos', 'error');
  CURRENT_USER = { email, name: email.split('@')[0] };
  toggleSession(CURRENT_USER);
  showToast(`Bienvenido, ${CURRENT_USER.name}`);
});

// Simular creación de cuenta
$('#signupForm')?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const name = $('#suName')?.value.trim();
  const email = $('#suEmail')?.value.trim();
  if (!email || !name) return showToast('Completa todos los campos', 'error');
  showToast(`Cuenta creada para ${name}`);
  $('#signupForm').reset();
});

// Cerrar sesión
$('#logoutBtn')?.addEventListener('click', ()=>{
  CURRENT_USER = null;
  toggleSession(null);
  showToast('👋 Sesión cerrada');
});
$('#logoutNav')?.addEventListener('click', ()=>{
  CURRENT_USER = null;
  toggleSession(null);
  showToast('👋 Sesión cerrada');
});

// =========================
//  Dataset de vuelos (mock)
// =========================
let FLIGHTS = [
  { id:'ANX654', from:'SDQ', to:'MIA', dst:'MIA', duration:'2h 10m', stops:'Directo',  tags:['Directo'],     price:320 },
  { id:'ANX771', from:'SDQ', to:'MIA', dst:'MIA', duration:'2h 20m', stops:'1 escala', tags:['Oferta'],      price:280 },
  { id:'ANX889', from:'PUJ', to:'MIA', dst:'MIA', duration:'2h 05m', stops:'Directo',  tags:['Corporativo'], price:360 },
  { id:'ANX203', from:'SDQ', to:'PTY', dst:'PTY', duration:'2h 55m', stops:'1 escala', tags:['Oferta'],      price:410 },
  { id:'ANX221', from:'SDQ', to:'PTY', dst:'PTY', duration:'2h 45m', stops:'Directo',  tags:['Directo'],     price:450 },
  { id:'ANX412', from:'SDQ', to:'BOG', dst:'BOG', duration:'3h 20m', stops:'Directo',  tags:['Directo'],     price:520 },
  { id:'ANX415', from:'SDQ', to:'BOG', dst:'BOG', duration:'4h 00m', stops:'1 escala', tags:['Oferta'],      price:460 },
  { id:'ANX512', from:'SDQ', to:'SJU', dst:'SJU', duration:'1h 10m', stops:'Directo',  tags:['Directo'],     price:240 },
  { id:'ANX518', from:'SDQ', to:'SJU', dst:'SJU', duration:'2h 30m', stops:'1 escala', tags:['Corporativo'], price:210 },
  { id:'ANX930', from:'JFK', to:'SDQ', dst:'SDQ', duration:'3h 45m', stops:'Directo',  tags:['Directo'],     price:420 },
];

let CURRENT_FLIGHT = null;
let SELECTED_SEAT  = null;

// =========================
//  Render de vuelos
// =========================
function renderFlights(list){
  const grid = $('#flightsGrid');
  const empty = $('#no-results');
  grid.innerHTML = '';
  if (!list || !list.length){ empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');

  const frag = document.createDocumentFragment();
  list.forEach(f=>{
    const el = document.createElement('article');
    el.className = 'flight-card';
    el.innerHTML = `
      <header class="flight-card__header">
        <h4 class="flight-card__title">${f.from} → ${f.to}</h4>
        <div class="price">$${f.price}</div>
      </header>
      <ul class="flight-card__meta">
        <li>Vuelo: ${f.id}</li>
        <li>Duración: ${f.duration}</li>
        <li>Paradas: ${f.stops}</li>
      </ul>
      <div class="flight-card__actions">
        <span class="badge">${(f.tags && f.tags[0]) || '—'}</span>
        <button class="btn btn--primary" data-id="${f.id}">Reservar</button>
      </div>
    `;
    frag.appendChild(el);
  });
  grid.appendChild(frag);
}
renderFlights(FLIGHTS);

// =========================
//  Filtros
// =========================
function applySearchFilters(){
  const destination = $('#destination').value || '';
  const priceMax = Number($('#price').value || Infinity);
  const direct = $('#direct').checked;

  const filtered = FLIGHTS.filter(f=>{
    const okDst   = !destination || f.dst === destination;
    const okPrice = f.price <= priceMax;
    const okDirect= direct ? f.stops.toLowerCase()==='directo' : true;
    return okDst && okPrice && okDirect;
  });
  renderFlights(filtered);
}
$('#price')?.addEventListener('input', (e)=>{
  $('#priceLabel').textContent = `$${e.target.value}`; applySearchFilters();
});
$('#destination')?.addEventListener('change', applySearchFilters);
$('#direct')?.addEventListener('change', applySearchFilters);
$('#flightSearchForm')?.addEventListener('submit', (e)=>{ e.preventDefault(); applySearchFilters(); });

// =========================
//  Asientos (localStorage simple)
// =========================
const SEATS_KEY = 'occupiedSeats';
function getOccupied(){ try{ return new Set(JSON.parse(localStorage.getItem(SEATS_KEY)||'[]')); }catch{ return new Set(); } }
function setOccupied(set){ localStorage.setItem(SEATS_KEY, JSON.stringify(Array.from(set))); }
function seatKey(id){ return id; }
function paintSeatmap(){
  const occ = getOccupied();
  $$('input[name="seat"]').forEach(r=>{
    const lbl = $(`label[for="${r.id}"]`);
    if (occ.has(seatKey(r.id))){ r.disabled = true; lbl.classList.add('seat--occupied'); }
    else { r.disabled = false; lbl.classList.remove('seat--occupied'); }
    r.checked = false;
  });
  SELECTED_SEAT = null;
  $('#ticketSeat').textContent = '—';
}

$$('input[name="seat"]').forEach(r=>{
  r.addEventListener('change', ()=>{
    SELECTED_SEAT = r.id;
    $('#ticketSeat').textContent = r.id;
  });
});

$('#lockSeatBtn')?.addEventListener('click', (e)=>{
  e.preventDefault();
  if (!CURRENT_FLIGHT){ showToast('Primero elige un vuelo.', 'error'); return; }
  if (!SELECTED_SEAT){ showToast('Selecciona un asiento para continuar.', 'error'); return; }
  const occ = getOccupied(); occ.add(seatKey(SELECTED_SEAT)); setOccupied(occ);
  paintSeatmap();
  showToast(`Asiento ${SELECTED_SEAT} confirmado ✅`);
});

// =========================
//  Seleccionar vuelo
// =========================
document.addEventListener('click', (e)=>{
  const btn = e.target.closest('.flight-card .btn--primary');
  if (!btn) return;
  if (!CURRENT_USER){ return showToast('Debes iniciar sesión para reservar.', 'error'); }
  const id = btn.getAttribute('data-id');
  const f = FLIGHTS.find(x=>x.id===id);
  if (!f) return;
  CURRENT_FLIGHT = f;

  $('#ticketRoute').textContent = `${f.from} → ${f.to}`;
  $('#ticketDate').textContent  = new Date().toString();
  $('#ticketTotal').textContent = `$${f.price}`;
  paintSeatmap();

  $('#confirmation')?.scrollIntoView({behavior:'smooth'});
});

// =========================
//  Pago y confirmación
// =========================
const overlay   = $('#paymentOverlay');
const closePay  = $('#closePayment');
const payForm   = $('#paymentForm');
const payStatus = $('#paymentStatus');
const confirmBtn= $('#confirmBookingBtn');

function openPayment(){ overlay.classList.remove('hidden'); overlay.setAttribute('aria-hidden','false'); $('#payName').focus(); }
function closePaymentModal(){ overlay.classList.add('hidden'); overlay.setAttribute('aria-hidden','true'); payForm.reset(); payStatus.classList.add('hidden'); }

confirmBtn?.addEventListener('click',(e)=>{
  e.preventDefault();
  if (!CURRENT_FLIGHT) return showToast('Selecciona un vuelo primero','error');
  if (!SELECTED_SEAT) return showToast('Selecciona y confirma un asiento','error');
  openPayment();
});
closePay?.addEventListener('click', closePaymentModal);
overlay?.addEventListener('click', (e)=>{ if (e.target === overlay) closePaymentModal(); });

payForm?.addEventListener('submit', (e)=>{
  e.preventDefault();
  payStatus.classList.remove('hidden');
  $('#paySubmit').disabled = true;
  setTimeout(()=>{
    payStatus.classList.add('hidden');
    $('#paySubmit').disabled = false;
    closePaymentModal();
    finalizeReservation();
  }, 1500);
});

// =========================
//  Confirmar + Cancelar reserva
// =========================
function genCode(){ return `ANX-${Math.floor(10000+Math.random()*90000)}`; }
function parseDate(str){
  const dt = new Date(str);
  if (isNaN(dt)) return {date:str,time:'—'};
  return {
    date: dt.toLocaleDateString(undefined,{day:'2-digit',month:'long',year:'numeric'}),
    time: dt.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})
  };
}
function finalizeReservation(){
  const code = genCode();
  const {date,time} = parseDate($('#ticketDate').textContent || new Date());
  $('#resCode').textContent = code;
  $('#resFlight').textContent = CURRENT_FLIGHT.id;
  $('#resRoute').textContent  = `${CURRENT_FLIGHT.from} → ${CURRENT_FLIGHT.to}`;
  $('#resDate').textContent   = date;
  $('#resTime').textContent   = time;
  $('#resSeat').textContent   = SELECTED_SEAT;
  $('#resPassenger').textContent = CURRENT_USER?.name || 'Cliente';
  localStorage.setItem('lastReservation', JSON.stringify({code, flight:CURRENT_FLIGHT.id, seat:SELECTED_SEAT, status:'CONFIRMED'}));
  $('#bookingSuccess').classList.remove('hidden');
  $('#postSuccessAdmin').classList.remove('hidden');
  showToast('¡Reserva confirmada! 🎉');
}

$('#cancelReservationBtn')?.addEventListener('click', ()=>{
  const raw = localStorage.getItem('lastReservation');
  if (!raw) return showToast('No hay reserva para cancelar','error');
  const r = JSON.parse(raw);
  if (r.status==='CANCELLED') return showToast('Ya estaba cancelada','error');
  const occ=getOccupied(); occ.delete(seatKey(r.seat)); setOccupied(occ); paintSeatmap();
  r.status='CANCELLED'; localStorage.setItem('lastReservation',JSON.stringify(r));
  $('#bookingSuccess .booking-success__title').textContent='Reserva cancelada';
  $('#bookingSuccess .booking-success__subtitle').textContent='Tu reserva fue anulada.';
  showToast('Reserva cancelada 🛑');
});

// =========================
//  Admin local CRUD
// =========================
(function adminModule(){
  const admId=$('#admId'),admFrom=$('#admFrom'),admTo=$('#admTo'),admDate=$('#admDate'),admPrice=$('#admPrice'),admSeats=$('#admSeats');
  $('#btnCreateFlight')?.addEventListener('click',(e)=>{
    e.preventDefault();
    const id=(admId.value||'').toUpperCase().trim(); if(!id)return showToast('N° de vuelo requerido','error');
    const f={id,from:admFrom.value.toUpperCase(),to:admTo.value.toUpperCase(),dst:admTo.value.toUpperCase(),duration:'—',stops:'Directo',tags:['Directo'],price:Number(admPrice.value||0)};
    if(FLIGHTS.find(x=>x.id===id))return showToast('Ese vuelo ya existe','error');
    FLIGHTS.push(f); renderFlights(FLIGHTS); showToast(`Vuelo ${id} creado`);
  });
  $('#btnUpdateFlight')?.addEventListener('click',(e)=>{
    e.preventDefault();
    const id=(admId.value||'').toUpperCase().trim(); if(!id)return showToast('N° de vuelo requerido','error');
    const idx=FLIGHTS.findIndex(x=>x.id===id); if(idx===-1)return showToast('No existe','error');
    const prev=FLIGHTS[idx];
    FLIGHTS[idx]={...prev,from:(admFrom.value||prev.from).toUpperCase(),to:(admTo.value||prev.to).toUpperCase(),price:Number(admPrice.value||prev.price)};
    renderFlights(FLIGHTS); showToast(`Vuelo ${id} actualizado`);
  });
  $('#btnDeleteFlight')?.addEventListener('click',(e)=>{
    e.preventDefault();
    const id=(admId.value||'').toUpperCase().trim(); if(!id)return showToast('N° requerido','error');
    const before=FLIGHTS.length; FLIGHTS=FLIGHTS.filter(f=>f.id!==id);
    if(FLIGHTS.length===before)return showToast('No existe ese vuelo','error');
    renderFlights(FLIGHTS); showToast(`Vuelo ${id} eliminado`);
  });
})();

// =========================
//  Mostrar/Ocultar Fecha de Regreso
// =========================
const oneWayRadio   = document.getElementById('one-way');
const roundTripRadio= document.getElementById('round-trip');
const returnDateLabel = document.getElementById('returnDateLabel');

if (oneWayRadio && roundTripRadio && returnDateLabel) {
  oneWayRadio.addEventListener('change', () => {
    returnDateLabel.classList.add('hidden');
  });
  roundTripRadio.addEventListener('change', () => {
    returnDateLabel.classList.remove('hidden');
  });
}
