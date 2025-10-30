import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

type Slot = { id:number, date:string, available:number, priceCents:number };
type Exp = { id:number, title:string, description:string, imageUrl:string, priceCents:number, slots:Slot[] };

export default function Details(){
  const { id } = useParams();
  const navigate = useNavigate();
  const [exp, setExp] = useState<Exp | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [qty, setQty] = useState(1);

  useEffect(()=>{
    if(!id) return;
    api.get(`/experiences/${id}`).then(r=>setExp(r.data)).catch(()=>{}).finally(()=>setLoading(false));
  },[id]);

  if(loading) return <div className="p-8">Loading...</div>;
  if(!exp) return <div className="p-8">Not found</div>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <button className="text-indigo-600 mb-4" onClick={()=>history.back()}>Back</button>
      <img src={exp.imageUrl} className="w-full h-64 object-cover rounded" />
      <h1 className="text-2xl font-semibold mt-4">{exp.title}</h1>
      <p className="mt-2 text-gray-700">{exp.description}</p>

      <div className="mt-6">
        <h3 className="font-medium">Available slots</h3>
        <div className="space-y-2 mt-3">
          {exp.slots.map(s=>(
            <div key={s.id} className="p-3 bg-white rounded shadow flex items-center justify-between">
              <div>
                <div>{new Date(s.date).toLocaleString()}</div>
                <div className="text-sm text-gray-500">Available: {s.available}</div>
              </div>
              <div className="flex items-center gap-3">
                <div>₹{(s.priceCents/100).toFixed(0)}</div>
                <input type="number" min={1} max={s.available} value={qty} onChange={e=>setQty(Number(e.target.value))} className="w-16 p-1 border rounded" />
                <button disabled={s.available<=0} onClick={()=>{ setSelectedSlot(s.id); navigate('/checkout', { state: { exp, slotId: s.id, qty }}); }} className="px-3 py-1 bg-indigo-600 text-white rounded disabled:opacity-50">Book</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
