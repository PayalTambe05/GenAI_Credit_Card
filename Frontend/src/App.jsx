import React, { useState, useRef, useEffect } from 'react';
import { sendMessage, getMockDB } from './api';
import './styles.css';

export default function App() {
  const [messages, setMessages] = useState([
    { from:'bot', text: 'Hi — I can help with KYC, virtual card activation, metal card tracking, transactions, EMI, bills, rewards, and blocking cards.'}
  ]);
  const [text, setText] = useState('');
  const [dbSnapshot, setDbSnapshot] = useState(null);
  const messagesRef = useRef();

  useEffect(()=> {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages]);

  async function handleSend() {
    if (!text.trim()) return;
    append({ from: 'user', text });
    const t = text;
    setText('');
    try {
      const res = await sendMessage(t);
      handleBotResponse(res);
    } catch (e) {
      append({ from:'bot', text: 'Error contacting server.'});
    }
  }

  function append(m){ setMessages(ms => [...ms, m]); }

  function speak(msg) {
    try {
      const u = new SpeechSynthesisUtterance(msg);
      u.lang = 'en-IN';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch(e) {}
  }

  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert('Speech recognition not supported in this browser.');
    const rec = new SpeechRecognition();
    rec.lang = 'en-IN';
    rec.onresult = (ev) => { setText(ev.results[0][0].transcript); };
    rec.start();
  }

  function handleBotResponse(res) {
    if (!res) return append({ from:'bot', text: 'No response' });
    if (res.type === 'info') {
      append({ from:'bot', text: res.answer });
      speak(res.answer);
      return;
    }
    if (res.type === 'action') {
      switch(res.action) {
        case 'activate_virtual_card':
          append({ from:'bot', text: `Virtual card activated: last4 ${res.payload.last4 || res.payload.id}` });
          speak('Your virtual card is activated.');
          break;
        case 'track_delivery':
          append({ from:'bot', text: `Card ${res.payload.type} (last4 ${res.payload.last4}) is ${res.payload.status}. ETA: ${res.payload.delivery.eta}. Tracking ${res.payload.delivery.tracking}` });
          speak(`Your card is ${res.payload.status}. Expected on ${res.payload.delivery.eta}`);
          break;
        case 'list_transactions':
          append({ from:'bot', text: 'Here are your transactions:' });
          res.payload.forEach(tx => append({ from:'bot', text: `${tx.id} • ${tx.merchant} • ₹${tx.amount} • ${tx.date}` }));
          break;
        case 'convert_to_emi':
          append({ from:'bot', text: `EMI created: ${res.payload.id || ''} monthly ₹${res.payload.monthly} for ${res.payload.tenure} months.`});
          speak(`EMI created. Monthly ${res.payload.monthly} rupees`);
          break;
        case 'generate_bill':
          append({ from:'bot', text: `Bill: period ${res.payload.bill.period} amount ₹${res.payload.bill.amount} due ${res.payload.bill.dueDate}`});
          break;
        case 'make_payment':
          append({ from:'bot', text: `Payment successful. Paid ₹${res.payload.paid}. Remaining ₹${res.payload.remaining}`});
          speak('Payment processed in demo.');
          break;
        case 'rewards':
          append({ from:'bot', text: `You have ${res.payload.points} reward points.` });
          speak(`You have ${res.payload.points} points.`);
          break;
        case 'block_card':
          append({ from:'bot', text: res.payload.message });
          speak('Card has been blocked.');
          break;
        default:
          append({ from:'bot', text: JSON.stringify(res) });
      }
    }
  }

  async function refreshDB() {
    const db = await getMockDB();
    setDbSnapshot(db);
  }

  useEffect(()=>{ refreshDB(); }, []);

  return (
    <div className="app">
      <h1>GenAI Credit Card Assistant — Demo</h1>
      <div className="chat-container">
        <div className="messages" ref={messagesRef}>
          {messages.map((m,i) => (
            <div key={i} className={`message ${m.from}`}>
              <strong>{m.from==='user' ? 'You' : 'Bot'}: </strong>
              <span>{m.text}</span>
            </div>
          ))}
        </div>

        <div style={{paddingTop:8}}>
          <div className="controls">
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Ask e.g. 'activate virtual card', 'track my metal card', 'convert txn1002 to emi 6'"
              onKeyDown={(e)=> { if (e.key==='Enter') handleSend(); }}
            />
            <button onClick={handleSend}>Send</button>
            <button onClick={startVoice}>🎙️</button>
            <button onClick={refreshDB}>Refresh DB</button>
          </div>
        </div>
      </div>

      <div style={{marginTop:12}}>
        <h3>Mock DB snapshot (demo)</h3>
        <pre style={{background:'#f3f4f6', padding:8, maxHeight:220, overflow:'auto'}}>{JSON.stringify(dbSnapshot, null, 2)}</pre>
      </div>
    </div>
  );
}
