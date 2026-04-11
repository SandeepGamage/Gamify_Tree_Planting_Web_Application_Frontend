import React, { useState } from 'react';
import {
    Phone, Mail, MapPin, Send, CheckCircle,
    Clock, MessageSquare, Leaf, ArrowRight
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const ContactPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });
    const [submitted, setSubmitted] = useState(false);
    const [sending, setSending] = useState(false);

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSending(true);
        // Simulate send delay
        setTimeout(() => {
            setSending(false);
            setSubmitted(true);
        }, 1500);
    };

    const contactCards = [
        {
            icon: Phone,
            label: 'Call Us',
            value: '+94 112 784 398',
            sub: 'Mon – Fri, 9am – 6pm IST',
            href: 'tel:+94112784398',
            color: 'bg-green-500/10 text-green-700',
            accent: '#426B3E',
        },
        {
            icon: Mail,
            label: 'Email Us',
            value: 'evergreenhelp@gmail.com',
            sub: 'We reply within 24 hours',
            href: 'mailto:evergreenhelp@gmail.com',
            color: 'bg-[#C56B2E]/10 text-[#C56B2E]',
            accent: '#C56B2E',
        },
        {
            icon: MapPin,
            label: 'Visit Us',
            value: 'Malabe, Sri Lanka',
            sub: 'SLIIT Campus, New Kandy Rd',
            href: 'https://maps.google.com/?q=Malabe,+Sri+Lanka',
            color: 'bg-blue-500/10 text-blue-700',
            accent: '#3B82F6',
        },
    ];

    return (
        <div className="min-h-screen bg-[#FBFDFB] font-sans text-gray-800 overflow-x-hidden">
            <Navbar />

            {/* ── HERO ── */}
            <section className="relative pt-28 pb-20 px-4 sm:px-8 lg:px-16 overflow-hidden">
                {/* Decorative blobs */}
                <div className="absolute top-0 right-0 w-1/2 h-full bg-[#E8F0E5] rounded-bl-[120px] -z-10" />
                <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-[#EEDBBA]/40 rounded-full blur-3xl -z-10" />

                <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12">
                    {/* Text */}
                    <div className="lg:w-1/2 text-center lg:text-left">
                        <span className="inline-flex items-center gap-2 bg-green-100 text-green-800 text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full mb-6">
                            <Leaf size={14} /> Get In Touch
                        </span>
                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight mb-6">
                            We'd Love To
                            <br />
                            <span className="text-[#426B3E]">Hear From</span>
                            <br />
                            <span className="text-[#C56B2E]">You</span>
                            <span className="inline-block w-5 h-5 lg:w-7 lg:h-7 bg-green-900 rounded-full align-middle ml-2" />
                        </h1>
                        <p className="text-gray-500 leading-relaxed text-lg mb-8 max-w-md mx-auto lg:mx-0">
                            Have questions about EverGreen, our missions, or SDG 15? Reach out and our team will get back to you as soon as possible.
                        </p>
                        <div className="flex items-center gap-3 justify-center lg:justify-start text-sm font-bold text-[#426B3E]">
                            <Clock size={16} />
                            <span>Average response time: <span className="text-[#C56B2E]">Under 24 hours</span></span>
                        </div>
                    </div>

                    {/* Decorative visual */}
                    <div className="lg:w-1/2 flex justify-center lg:justify-end">
                        <div className="relative w-80 h-80 lg:w-96 lg:h-96">
                            <div className="absolute inset-0 bg-[#426B3E] rounded-full opacity-10 animate-pulse" />
                            <div className="absolute inset-8 bg-[#426B3E] rounded-full opacity-10" />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-40 h-40 lg:w-48 lg:h-48 bg-[#426B3E] rounded-full flex items-center justify-center shadow-2xl shadow-green-900/30">
                                    <MessageSquare size={64} className="text-white" />
                                </div>
                            </div>
                            {/* Floating badges */}
                            <div className="absolute top-4 right-0 bg-white shadow-xl rounded-2xl px-5 py-3 flex items-center gap-3">
                                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                    <Phone size={14} className="text-green-700" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase">Phone</p>
                                    <p className="text-xs font-black text-gray-800">+94 112 784 398</p>
                                </div>
                            </div>
                            <div className="absolute bottom-4 left-0 bg-white shadow-xl rounded-2xl px-5 py-3 flex items-center gap-3">
                                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                                    <Mail size={14} className="text-[#C56B2E]" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase">Email</p>
                                    <p className="text-xs font-black text-gray-800">evergreenhelp@gmail.com</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── CONTACT CARDS ── */}
            <section className="px-4 sm:px-8 lg:px-16 py-8 max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {contactCards.map((card, idx) => {
                        const Icon = card.icon;
                        return (
                            <a
                                key={idx}
                                href={card.href}
                                target={card.icon === MapPin ? '_blank' : undefined}
                                rel="noreferrer"
                                className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-8 flex flex-col gap-4"
                            >
                                <div className={`w-14 h-14 rounded-2xl ${card.color} flex items-center justify-center`}>
                                    <Icon size={24} />
                                </div>
                                <div>
                                    <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">{card.label}</p>
                                    <p className="text-lg font-extrabold text-gray-800 break-all">{card.value}</p>
                                    <p className="text-sm text-gray-500 font-medium mt-1">{card.sub}</p>
                                </div>
                                <div className="flex items-center gap-2 text-sm font-bold mt-auto" style={{ color: card.accent }}>
                                    <span>Connect Now</span>
                                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                </div>
                            </a>
                        );
                    })}
                </div>
            </section>

            {/* ── FORM + MAP ── */}
            <section className="px-4 sm:px-8 lg:px-16 py-16 max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

                    {/* Contact Form */}
                    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8 lg:p-10">
                        <div className="mb-8">
                            <h2 className="text-3xl font-extrabold tracking-tight mb-2">Send a Message</h2>
                            <p className="text-gray-500 text-sm font-medium">Fill in the form below and we'll get back to you shortly.</p>
                        </div>

                        {submitted ? (
                            <div className="flex flex-col items-center justify-center text-center py-16 gap-6 animate-fade-in">
                                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                                    <CheckCircle size={40} className="text-green-600" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-extrabold text-gray-800">Message Sent!</h3>
                                    <p className="text-gray-500 mt-2 font-medium">Thank you for reaching out. We'll be in touch within 24 hours.</p>
                                </div>
                                <button
                                    onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', subject: '', message: '' }); }}
                                    className="bg-[#426B3E] text-white px-8 py-3 rounded-full font-bold hover:bg-[#1C361D] transition-colors shadow-lg"
                                >
                                    Send Another
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Your Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="John Doe"
                                            className="w-full px-5 py-3.5 rounded-2xl border-2 border-gray-100 focus:border-[#426B3E] outline-none text-sm font-semibold transition-colors bg-gray-50 focus:bg-white placeholder-gray-400"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="john@example.com"
                                            className="w-full px-5 py-3.5 rounded-2xl border-2 border-gray-100 focus:border-[#426B3E] outline-none text-sm font-semibold transition-colors bg-gray-50 focus:bg-white placeholder-gray-400"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Subject</label>
                                    <input
                                        type="text"
                                        name="subject"
                                        required
                                        value={formData.subject}
                                        onChange={handleChange}
                                        placeholder="How can we help?"
                                        className="w-full px-5 py-3.5 rounded-2xl border-2 border-gray-100 focus:border-[#426B3E] outline-none text-sm font-semibold transition-colors bg-gray-50 focus:bg-white placeholder-gray-400"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Message</label>
                                    <textarea
                                        name="message"
                                        required
                                        rows={5}
                                        value={formData.message}
                                        onChange={handleChange}
                                        placeholder="Tell us more about your question or feedback..."
                                        className="w-full px-5 py-3.5 rounded-2xl border-2 border-gray-100 focus:border-[#426B3E] outline-none text-sm font-semibold transition-colors bg-gray-50 focus:bg-white resize-none placeholder-gray-400"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={sending}
                                    className="w-full bg-[#426B3E] hover:bg-[#1C361D] text-white py-4 rounded-2xl font-extrabold text-base flex items-center justify-center gap-3 shadow-lg shadow-green-900/20 transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
                                >
                                    {sending ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Send size={18} />
                                            Send Message
                                        </>
                                    )}
                                </button>
                            </form>
                        )}
                    </div>

                    {/* Map + Details */}
                    <div className="flex flex-col gap-6">
                        {/* Google Maps Embed — Malabe, Sri Lanka */}
                        <div className="rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm h-80 lg:h-96 flex-shrink-0">
                            <iframe
                                title="EverGreen Office Location — Malabe, Sri Lanka"
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.588476888628!2d79.97299097411247!3d6.914568419065266!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae256db1a6771c5%3A0x2c63e344ab9a7536!2sMalabe%2C%20Sri%20Lanka!5e0!3m2!1sen!2slk!4v1712753000000!5m2!1sen!2slk"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>

                        {/* Quick Info Card */}
                        <div className="bg-[#426B3E] text-white rounded-[2.5rem] p-8 flex-1">
                            <h3 className="text-xl font-extrabold mb-6">Office Information</h3>
                            <div className="space-y-5">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                                        <MapPin size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-widest text-green-200 mb-1">Address</p>
                                        <p className="font-bold">New Kandy Road, Malabe</p>
                                        <p className="text-green-200 text-sm">Western Province, Sri Lanka</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                                        <Phone size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-widest text-green-200 mb-1">Phone</p>
                                        <p className="font-bold">+94 112 784 398</p>
                                        <p className="text-green-200 text-sm">Available Mon – Fri, 9am – 6pm</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                                        <Mail size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-widest text-green-200 mb-1">Email</p>
                                        <p className="font-bold break-all">evergreenhelp@gmail.com</p>
                                        <p className="text-green-200 text-sm">24-hour reply guarantee</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                                        <Clock size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-widest text-green-200 mb-1">Working Hours</p>
                                        <p className="font-bold">Mon – Fri: 9:00 AM – 6:00 PM</p>
                                        <p className="text-green-200 text-sm">Sat: 9:00 AM – 1:00 PM</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── CTA BANNER ── */}
            <section className="bg-[#1C361D] text-white py-16 px-6 sm:px-8 lg:px-16 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center" />
                <div className="relative max-w-4xl mx-auto text-center z-10">
                    <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
                        Ready to Make a Difference?
                    </h2>
                    <p className="text-green-200 mb-8 max-w-xl mx-auto">
                        Join thousands of Eco-Warriors already planting trees, completing missions, and earning XP with EverGreen.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a href="/signup" className="bg-white text-[#1C361D] px-8 py-4 rounded-full font-extrabold hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 shadow-lg">
                            Join EverGreen <ArrowRight size={18} />
                        </a>
                        <a href="/missions" className="border-2 border-white/40 text-white px-8 py-4 rounded-full font-bold hover:bg-white/10 transition-colors flex items-center justify-center gap-2">
                            View Missions
                        </a>
                    </div>
                </div>
            </section>

            <Footer />

            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(12px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in { animation: fade-in 0.45s ease-out forwards; }
            ` }} />
        </div>
    );
};

export default ContactPage;
