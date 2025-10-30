import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function Result(){
  const loc = useLocation();
  const nav = useNavigate();
  const state:any = loc.state;

  if(!state) return <div className="p-8">No result</div>;

  if(state.success){
    return (
      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-semibold text-green-600">Booking Confirmed</h1>
        <p className="mt-3">Booking ID: <strong>{state.booking.bookingId}</strong></p>
        <p className="mt-3">Total paid: ₹{(state.booking.totalCents/100).toFixed(0)}</p>
        <button className="mt-6 px-4 py-2 bg-indigo-600 text-white rounded" onClick={()=>nav('/')}>Back to Home</button>
      </div>
    );
  } else {
    return (
      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-semibold text-red-600">Booking Failed</h1>
        <p className="mt-3">{state.error}</p>
        <button className="mt-6 px-4 py-2 bg-indigo-600 text-white rounded" onClick={()=>nav('/')}>Back to Home</button>
      </div>
    );
  }
}
