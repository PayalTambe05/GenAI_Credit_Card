const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const cardService = require('./services/cardService');
const deliveryService = require('./services/deliveryService');
const transactionService = require('./services/transactionService');
const emiService = require('./services/emiService');
const billingService = require('./services/billingService');
const rewardsService = require('./services/rewardsService');
const securityService = require('./services/securityService');

const app = express();
app.use(cors());
app.use(express.json());

const INTENTS = JSON.parse(fs.readFileSync(path.join(__dirname,'intents.json'),'utf8'));
let DB = JSON.parse(fs.readFileSync(path.join(__dirname,'mockdb.json'),'utf8'));

// util: simple intent matcher
function matchIntent(text) {
  const t = (text||'').toLowerCase();
  for (const intent of INTENTS) {
    for (const p of intent.patterns) {
      if (t.includes(p.toLowerCase())) {
        return intent;
      }
    }
  }
  // fallback: match keywords
  for (const intent of INTENTS) {
    for (const p of intent.patterns) {
      const tok = p.split(' ')[0];
      if (t.includes(tok)) return intent;
    }
  }
  return null;
}

// extract slots via regex patterns for each slot in intent
function extractSlots(intent, text) {
  const slots = {};
  if (!intent || !intent.slots) return slots;
  for (const s of intent.slots) {
    const re = new RegExp(s.pattern,'i');
    const m = text.match(re);
    if (m) {
      // get last captured group or full match
      const val = (m[1] || m[0] || '').toString().trim();
      slots[s.name] = val;
    }
  }
  return slots;
}

// main message endpoint
app.post('/api/message', (req,res) => {
  const { text = '', userId = 'u1' } = req.body;
  const intent = matchIntent(text);
  const slots = extractSlots(intent, text);
  if (!intent) {
    return res.json({ type:'info', answer: "Sorry, I didn't understand. Try: 'check balance', 'block card', 'activate virtual card'." });
  }

  // route by intent
  (async () => {
    switch (intent.intent) {
      case 'kyc_status': {
        const user = DB.users.find(u=>u.id===userId);
        return res.json({ type:'info', answer: `KYC status: ${user ? user.kyc : 'UNKNOWN'}` });
      }

      case 'activate_virtual_card': {
        const last4 = slots.card_id || '';
        const out = cardService.activateVirtualCard(DB, userId, last4.replace(/\D/g,''));
        if (out.error) return res.json({ type:'error', error: out.error });
        return res.json({ type:'action', action:'activate_virtual_card', payload: out.card });
      }

      case 'track_metal_card': {
        const last4 = slots.card_id || '';
        const out = deliveryService.trackCardDelivery(DB, userId, 'metal', last4.replace(/\D/g,''));
        if (out.error) return res.json({ type:'error', error: out.error });
        return res.json({ type:'action', action:'track_delivery', payload: out.card });
      }

      case 'check_transactions': {
        const count = parseInt(slots.count || 5,10) || 5;
        const out = transactionService.listTransactions(DB, userId, count);
        if (out.error) return res.json({ type:'error', error: out.error });
        return res.json({ type:'action', action:'list_transactions', payload: out.transactions });
      }

      case 'convert_to_emi': {
        const txnId = slots.txn_id || text.match(/(txn|tx|transaction)\s*[:#]?\s*(\w+\d+)/i) ? text.match(/(txn|tx|transaction)\s*[:#]?\s*(\w+\d+)/i)[2] : (slots.txn_id || '');
        const tenure = slots.tenure || '6';
        const out = emiService.convertToEMI(DB, userId, txnId, tenure);
        if (out.error) return res.json({ type:'error', error: out.error });
        return res.json({ type:'action', action:'convert_to_emi', payload: out.emi });
      }

      case 'generate_bill': {
        const period = slots.period || null;
        const out = billingService.generateStatement(DB, userId, period);
        if (out.error) return res.json({ type:'error', error: out.error });
        return res.json({ type:'action', action:'generate_bill', payload: out });
      }

      case 'make_payment': {
        let amount = 0;
        if (slots.amount) {
          const num = parseFloat(slots.amount.replace(/[^\d.]/g,'')) || 0;
          amount = num;
        } else if (/minimum/i.test(text)) {
          const bill = DB.bills.find(b=>b.userId===userId);
          amount = bill ? bill.minimumDue || 0 : 0;
        } else { amount = 0; }
        if (!amount) return res.json({ type:'info', answer: 'Please specify an amount or say "pay minimum" or "pay full".' });
        const out = billingService.makePayment(DB, userId, amount);
        if (out.error) return res.json({ type:'error', error: out.error });
        return res.json({ type:'action', action:'make_payment', payload: { paid: amount, remaining: out.remaining } });
      }

      case 'check_rewards': {
        const out = rewardsService.getRewards(DB, userId);
        if (out.error) return res.json({ type:'error', error: out.error });
        return res.json({ type:'action', action:'rewards', payload: { points: out.points } });
      }

      case 'block_card': {
    // Try extracting last 4 from slot or regex
    let last4 = '';

    if (slots.card_id) {
        last4 = slots.card_id.replace(/\D/g, '');
    } else {
        const m = text.match(/\b(\d{4})\b/);
        if (m) last4 = m[1];
    }

    // Fallback to first card if none found
    const user = DB.users.find(u => u.id === userId);
    if (!last4 && user && user.cards.length > 0) {
        last4 = user.cards[0].last4;
    }

    const out = securityService.blockCard(DB, userId, last4);

    if (out.error)
        return res.json({ type: 'error', error: out.error });

    return res.json({ type: 'action', action: 'block_card', payload: out });
}

      default:
        return res.json({ type:'info', answer: 'Intent recognized but no handler implemented.' });
    }
  })();
});

// small route to fetch mock db (for admin or frontend in demo)
app.get('/api/mockdb', (req,res) => res.json(DB));

// persist DB (for demo only)
app.post('/api/persist', (req,res) => {
  fs.writeFileSync(path.join(__dirname,'mockdb.json'), JSON.stringify(DB, null, 2));
  return res.json({ ok: true });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log(`Mock backend running on http://localhost:${PORT}`));
