import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Checkout(){
  const loc = useLocation();
  const nav = useNavigate();
  const state:any = loc.state;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [promo, setPromo] = useState('');
  const [applying, setApplying] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [total, setTotal] = useState(state ? (state.exp.priceCents * state.qty) : 0);

  useEffect(()=>{
    if(state) setTotal(state.exp.priceCents * state.qty);
  },[state]);

  if(!state) return <div className="p-8">No booking selected</div>;

  const applyPromo = async () => {
    setApplying(true);
    try{
      const res = await api.post('/promo/validate', { code: promo, totalCents: total });
      if(res.data.valid){ setDiscount(res.data.discountCents); setTotal(res.data.newTotalCents); alert('Promo applied'); }
      else alert(res.data.error||'Invalid promo');
    }catch(e){ alert('Error'); }
    setApplying(false);
  };

  const submit = async () => {
    try{
      const payload = { slotId: state.slotId, name, email, phone, qty: state.qty, promoCode: promo || undefined };
      const res = await api.post('/bookings', payload);
      nav('/result', { state: { success: true, booking: res.data } });
    }catch(err:any){
      const message = err?.response?.data?.error || 'Booking failed';
      nav('/result', { state: { success: false, error: message, details: err?.response?.data } });
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <div className="mt-4 bg-white p-4 rounded shadow">
        <div className="mb-2">Experience: <strong>{state.exp.title}</strong></div>
        <div>Slot qty: {state.qty}</div>
        <div className="mt-2">Total: ₹{(total/100).toFixed(0)} {discount>0 && <span className="text-green-600"> (Saved ₹{(discount/100).toFixed(0)})</span>}</div>
      </div>

      <div className="mt-4 space-y-3">
        <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} className="w-full p-2 border rounded" />
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full p-2 border rounded" />
        <input placeholder="Phone" value={phone} onChange={e=>setPhone(e.target.value)} className="w-full p-2 border rounded" />
        <div className="flex gap-2">
          <input placeholder="Promo code" value={promo} onChange={e=>setPromo(e.target.value)} className="p-2 border rounded flex-1" />
          <button onClick={applyPromo} disabled={applying} className="px-3 py-2 bg-indigo-600 text-white rounded">Apply</button>
        </div>
        <button onClick={submit} className="w-full py-2 bg-green-600 text-white rounded">Confirm Booking</button>
      </div>
    </div>
  );
}
