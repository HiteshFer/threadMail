const express = require('express');
const pool = require('./db');
const transporter = require('./mailer');
require('dotenv').config();

const app = express();
app.use(express.json());

// 1. Send product details email (first email in thread)
app.post('/api/product-details', async (req, res) => {
  const { customerEmail, productName } = req.body;
  if (!customerEmail) return res.status(400).json({ error: 'customerEmail required' });

  const subject = `Product Details - ${productName || 'Your Product'}`;

  try {
    const info = await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: customerEmail,
      subject,
      html: `<p>Hi,</p><p>Here are the details for <b>${productName || 'your product'}</b>.</p>`
    });

    const [result] = await pool.execute(
      `INSERT INTO email_threads (customer_email, subject, first_message_id)
       VALUES (?, ?, ?)`,
      [customerEmail, subject, info.messageId]
    );

    res.json({
      ok: true,
      threadId: result.insertId,
      messageId: info.messageId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 2. Send size details email (reply in same thread)
app.post('/api/size-details', async (req, res) => {
  const { customerEmail } = req.body;
  if (!customerEmail) return res.status(400).json({ error: 'customerEmail required' });

  try {
    const [rows] = await pool.execute(
      `SELECT id, subject, first_message_id
       FROM email_threads
       WHERE customer_email = ?
       ORDER BY created_at DESC
       LIMIT 1`,
      [customerEmail]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'No prior thread found for this customer' });
    }

    const thread = rows[0];

    const info = await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: customerEmail,
      subject: thread.subject, // same subject keeps thread
      html: `<p>Hi,</p><p>Here are the size details: S / M / L / XL.</p>`,
      inReplyTo: thread.first_message_id,
      references: [thread.first_message_id]
    });

    res.json({
      ok: true,
      threadId: thread.id,
      repliedTo: thread.first_message_id,
      messageId: info.messageId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 3. List threads (for inspection)
app.get('/api/threads', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, customer_email, subject, first_message_id, created_at
       FROM email_threads
       ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));