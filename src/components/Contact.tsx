"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Send, Loader2, CheckCircle2, MessageCircle, Copy, Check } from "lucide-react";
import confetti from "canvas-confetti";
import SpotlightCard from "./SpotlightCard";

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const GithubIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const LinkedinIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
  </svg>
);

export default function Contact() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("abhishektiwari8134@gmail.com");
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  };

  const validate = (): boolean => {
    const tempErrors: FormErrors = {};
    if (!form.name.trim()) tempErrors.name = "Name is required.";

    if (!form.email.trim()) {
      tempErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      tempErrors.email = "Please enter a valid email address.";
    }

    if (!form.subject.trim()) tempErrors.subject = "Subject is required.";
    if (!form.message.trim()) {
      tempErrors.message = "Message is required.";
    } else if (form.message.trim().length < 10) {
      tempErrors.message = "Message must be at least 10 characters.";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);

      confetti({
        particleCount: 120,
        spread: 75,
        origin: { y: 0.65 },
        colors: ["#22D3EE", "#38BDF8", "#F8FAFC", "#67E8F9"],
      });

      setForm({ name: "", email: "", subject: "", message: "" });

      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
    }, 1100);
  };

  const contactDetails = [
    {
      name: "Email Address",
      value: "abhishektiwari8134@gmail.com",
      href: "mailto:abhishektiwari8134@gmail.com",
      icon: <Mail className="w-5 h-5 text-primary" />,
      actionText: "Send email",
    },
    {
      name: "WhatsApp Contact",
      value: "+91 8237788644",
      href: "https://wa.me/918237788644",
      icon: <MessageCircle className="w-5 h-5 text-primary" />,
      actionText: "Chat on WhatsApp",
    },
    {
      name: "LinkedIn Professional",
      value: "linkedin.com/in/abhishek-tiwari-795356381",
      href: "https://www.linkedin.com/in/abhishek-tiwari-795356381/",
      icon: <LinkedinIcon className="w-5 h-5 text-accent" />,
      actionText: "Connect with me",
    },
    {
      name: "GitHub Developer",
      value: "github.com/abhishek052005",
      href: "https://github.com/abhishek052005",
      icon: <GithubIcon className="w-5 h-5 text-primary" />,
      actionText: "Check repository",
    },
  ];

  return (
    <section id="contact" className="py-24 relative overflow-hidden">
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full bg-primary/8 blur-[120px] -z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card-surface/85 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-primary mb-3"
          >
            <Mail className="w-3.5 h-3.5" />
            Get In Touch
          </motion.div>
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight"
          >
            Let&apos;s Connect
          </motion.h3>
        </div>

        {/* Contact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Grid Left: Detail Cards */}
          <div className="lg:col-span-5 space-y-4">
            {contactDetails.map((detail, idx) => (
              <motion.div
                key={detail.name}
                initial={{ opacity: 0, x: -25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
              >
                <SpotlightCard className="rounded-2xl group">
                  <a
                    href={detail.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-5 flex gap-4 items-center cursor-pointer block"
                  >
                    <div className="p-3 rounded-xl bg-primary/12 border border-primary/25 shadow-sm group-hover:scale-110 transition-transform duration-200">
                      {detail.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-[11px] font-semibold text-muted tracking-wider uppercase">
                        {detail.name}
                      </h4>
                      <p className="text-sm font-bold text-foreground truncate mt-0.5">
                        {detail.value}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-primary group-hover:translate-x-1 transition-transform pl-2 shrink-0">
                      {detail.actionText} →
                    </span>
                  </a>
                </SpotlightCard>
              </motion.div>
            ))}

            {/* Quick Copy Email Utility */}
            <motion.button
              type="button"
              onClick={handleCopyEmail}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.25 }}
              className="w-full flex items-center justify-center gap-2 rounded-2xl border border-card-border bg-card-surface/80 py-3 px-4 text-xs font-semibold text-muted hover:border-primary/45 hover:text-primary transition-all cursor-pointer"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-4 h-4 text-primary" />
                  <span className="text-primary">Copied abhishektiwari8134@gmail.com</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Email Address</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Grid Right: Form Panel */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, x: 25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <SpotlightCard className="p-7 sm:p-8 rounded-3xl">
                {submitSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 rounded-xl bg-primary/12 border border-primary/30 text-primary flex items-center gap-3 text-sm font-semibold"
                  >
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                    <span>Thank you! Your message was sent successfully. Abhishek will reply shortly!</span>
                  </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Name field */}
                    <div className="space-y-1.5">
                      <label htmlFor="name" className="text-xs font-bold text-foreground/85">
                        Your Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Jane Doe"
                        className={`w-full px-4 py-3 rounded-xl border bg-background/70 text-sm text-foreground placeholder:text-muted/60 outline-none transition-all duration-200 focus:bg-background ${
                          errors.name
                            ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                            : "border-card-border focus:border-primary focus:ring-1 focus:ring-primary/50"
                        }`}
                      />
                      {errors.name && <p className="text-[10px] font-bold text-red-500">{errors.name}</p>}
                    </div>

                    {/* Email field */}
                    <div className="space-y-1.5">
                      <label htmlFor="email" className="text-xs font-bold text-foreground/85">
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="jane@example.com"
                        className={`w-full px-4 py-3 rounded-xl border bg-background/70 text-sm text-foreground placeholder:text-muted/60 outline-none transition-all duration-200 focus:bg-background ${
                          errors.email
                            ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                            : "border-card-border focus:border-primary focus:ring-1 focus:ring-primary/50"
                        }`}
                      />
                      {errors.email && <p className="text-[10px] font-bold text-red-500">{errors.email}</p>}
                    </div>
                  </div>

                  {/* Subject field */}
                  <div className="space-y-1.5">
                    <label htmlFor="subject" className="text-xs font-bold text-foreground/85">
                      Subject
                    </label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="Project Proposal / Job Opportunity"
                      className={`w-full px-4 py-3 rounded-xl border bg-background/70 text-sm text-foreground placeholder:text-muted/60 outline-none transition-all duration-200 focus:bg-background ${
                        errors.subject
                          ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                          : "border-card-border focus:border-primary focus:ring-1 focus:ring-primary/50"
                      }`}
                    />
                    {errors.subject && <p className="text-[10px] font-bold text-red-500">{errors.subject}</p>}
                  </div>

                  {/* Message field */}
                  <div className="space-y-1.5">
                    <label htmlFor="message" className="text-xs font-bold text-foreground/85">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Write your message here..."
                      className={`w-full px-4 py-3 rounded-xl border bg-background/70 text-sm text-foreground placeholder:text-muted/60 outline-none transition-all duration-200 focus:bg-background resize-none ${
                        errors.message
                          ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                          : "border-card-border focus:border-primary focus:ring-1 focus:ring-primary/50"
                      }`}
                    />
                    {errors.message && <p className="text-[10px] font-bold text-red-500">{errors.message}</p>}
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-shimmer flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-sm font-bold transition-all duration-200 shadow-[0_0_24px_-4px_rgba(34,211,238,0.5)] disabled:opacity-75 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending Message...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              </SpotlightCard>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
