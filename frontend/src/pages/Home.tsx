import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';

type Exp = { id:number, title:string, description:string, imageUrl:string, priceCents:number };

export default function Home(){
  const [exps, setExps] = useState<Exp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    api.get('/experiences').then(r=>{ setExps(r.data); }).catch(()=>{}).finally(()=>setLoading(false));
  },[]);

  if(loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-semibold mb-6">Experiences</h1>
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2">
        {exps.map(e=>(
          <div key={e.id} className="bg-white rounded-lg shadow p-4">
            <img src={e.imageUrl} alt={e.title} className="w-full h-40 object-cover rounded" />
            <h2 className="mt-3 text-xl font-medium">{e.title}</h2>
            <p className="text-sm text-gray-600 mt-2">{e.description}</p>
            <div className="mt-3 flex items-center justify-between">
              <div className="font-semibold">₹{(e.priceCents/100).toFixed(0)}</div>
              <Link to={`/details/${e.id}`} className="text-indigo-600">View</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
