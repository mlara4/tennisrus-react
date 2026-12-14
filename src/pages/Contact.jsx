import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const initialForm = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(() => ({ ...initialForm, subject: searchParams.get('subject') || '' }));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function submitForm(event) {
    event.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');
    if (Object.values(form).some((value) => !value.trim())) {
      setErrorMessage('Please complete all fields.');
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Unable to send your message.');
      setSuccessMessage('Your message has been sent successfully!');
      setForm(initialForm);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to send your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return <section className="contact-section"><div className="contact-container">
    <div className="contact-heading"><span className="eyebrow">GET IN TOUCH</span><h1>Contact TennisRus</h1><p>Have a question, suggestion, or want to connect with fellow tennis enthusiasts? Send us a message!</p></div>
    <form onSubmit={submitForm}>
      <div className="form-group"><label htmlFor="name">Your Name</label><input id="name" name="name" value={form.name} onChange={update} placeholder="Enter your name" required maxLength={100} /></div>
      <div className="form-group"><label htmlFor="email">Email Address</label><input id="email" name="email" type="email" value={form.email} onChange={update} placeholder="Enter your email" required maxLength={254} /></div>
      <div className="form-group"><label htmlFor="subject">Subject</label><input id="subject" name="subject" value={form.subject} onChange={update} placeholder="What is this about?" required maxLength={150} /></div>
      <div className="form-group"><label htmlFor="message">Message</label><textarea id="message" name="message" value={form.message} onChange={update} placeholder="Write your message here…" rows={6} required maxLength={5000} /></div>
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send Message'}</button>
      {successMessage && <p className="success-message">{successMessage}</p>}
      {errorMessage && <p className="error-message">{errorMessage}</p>}
    </form>
  </div></section>;
}
