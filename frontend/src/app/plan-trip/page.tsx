"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import axios from "axios";
import {
  ArrowUpRight,
  Mail,
  Phone,
  MessageCircle,
  Calendar,
  Sparkles,
  Plus,
  Minus,
  Check,
  MapPin,
  Globe,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { COUNTRIES } from "@/lib/countries";

interface ContactChannel {
  icon: typeof Mail;
  label: string;
  value: string;
  note: string;
  accent: string;
  href: string;
  external?: boolean;
  secondaryAction?: {
    label: string;
    href: string;
    external?: boolean;
  };
}

const SRI_LANKA_OFFICE = {
  title: "Nomadic Ventures – Sri Lanka",
  addressLines: [
    "No 6/12, 3rd Lane, Nawala Road,",
    "Rajagiriya, Sri Lanka.",
  ],
};

const CONTACT_CHANNELS: ContactChannel[] = [
  {
    icon: Mail,
    label: "Email",
    value: "info@nomadicsrilanka.com",
    note: "Direct studio inbox",
    accent: "#89F3FF",
    href: "mailto:info@nomadicsrilanka.com",
  },
  {
    icon: Phone,
    label: "Office Line",
    value: "0094 112 474 472",
    note: "Sri Lanka Head Office",
    accent: "#F4B942",
    href: "tel:+94112474472",
  },
  {
    icon: MessageCircle,
    label: "Call / WhatsApp",
    value: "0094 77 17 66 134",
    note: "Available on Call & WhatsApp",
    accent: "#25D366",
    href: "https://wa.me/94771766134",
    external: true,
    secondaryAction: {
      label: "Call",
      href: "tel:+94771766134",
    },
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "0094 77 11 56 646",
    note: "Dedicated WhatsApp desk",
    accent: "#25D366",
    href: "https://wa.me/94771156646",
    external: true,
  },
];

interface Representative {
  region: string;
  name: string;
  email: string;
  addressLines: string[];
  accent: string;
  phone?: {
    display: string;
    note: string;
    telHref: string;
    whatsappHref: string;
  };
}

const REPRESENTATIVES: Representative[] = [
  {
    region: "Spain",
    name: "Jerom Hiran",
    email: "hiran@nomadicsrilanka.com",
    addressLines: [
      "Calle Almazan 28,",
      "28011 Madrid,",
      "España",
    ],
    accent: "#F4B942",
    phone: {
      display: "0034 617 90 66 43",
      note: "Call / WhatsApp",
      telHref: "tel:+34617906643",
      whatsappHref: "https://wa.me/34617906643",
    },
  },
  {
    region: "Czech Republic & Slovakia",
    name: "Petra Pilařová",
    email: "petracz@nomadicsrilanka.com",
    addressLines: [
      "Diamantová 854/1,",
      "Plzeň, CZ-31200,",
      "Czech Republic.",
    ],
    accent: "#89F3FF",
    phone: {
      display: "+420 604 251 207",
      note: "Call / WhatsApp",
      telHref: "tel:+420604251207",
      whatsappHref: "https://wa.me/420604251207",
    },
  },
];

const FAQS = [
  {
    q: "How quickly will I hear back?",
    a: "A travel designer responds within four hours during studio hours, and by the next morning for after-hours enquiries.",
  },
  {
    q: "Do you have a minimum budget?",
    a: "Most of our private journeys start around $4,800 per person, but we'll always be honest if your brief is better suited elsewhere.",
  },
  {
    q: "Can you combine Sri Lanka and the Maldives?",
    a: "Yes — our most-requested itineraries pair a week across Sri Lanka with three to five nights on a Maldivian atoll.",
  },
  {
    q: "What happens after I send this form?",
    a: "We read it, draft a written response, and send a 25-minute call invite if it makes sense. No automated funnels.",
  },
];

const NOT_SURE_YET = "Not sure yet — help me choose";

export default function Page() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState("");
  const [sriLankaPackages, setSriLankaPackages] = useState<string[]>([]);
  const [maldivesResorts, setMaldivesResorts] = useState<string[]>([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    country: "",
    mobileNo: "",
    email: "",
    adults: "2",
    children: "0",
    infants: "0",
    location: "Sri Lanka",
    destination: NOT_SURE_YET,
    travelDate: "",
    noOfNights: "7",
    description: "",
  });

  // Populate the Destination dropdown with real, currently-published
  // packages/resorts instead of a static hardcoded region list.
  useEffect(() => {
    axios.get("/api/chatbot/data").then((res) => {
      if (!res.data?.success) return;
      const tourNames: string[] = [];
      (res.data.tourCategories || []).forEach((cat: any) => {
        (cat.tours || []).forEach((t: any) => {
          if (t?.name && !tourNames.includes(t.name)) tourNames.push(t.name);
        });
      });
      const resortNames: string[] = [];
      (res.data.resortCategories || []).forEach((cat: any) => {
        (cat.resorts || []).forEach((r: any) => {
          if (r?.name && !resortNames.includes(r.name)) resortNames.push(r.name);
        });
      });
      setSriLankaPackages(tourNames);
      setMaldivesResorts(resortNames);
    }).catch(() => {});
  }, []);

  const handleLocationChange = (val: string) => {
    setForm((prev) => ({ ...prev, location: val, destination: NOT_SURE_YET }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formEl = e.currentTarget as HTMLFormElement;
    if (!formEl.checkValidity()) {
      formEl.reportValidity();
      return;
    }
    setFormError("");
    setIsSubmitting(true);
    try {
      await axios.post("/api/inquiries", {
        source: "plan-trip",
        packageName: form.destination,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        country: form.country,
        mobileNo: form.mobileNo,
        adults: form.adults,
        children: form.children,
        infants: form.infants,
        location: form.location,
        destination: form.destination,
        travelDate: form.travelDate,
        noOfNights: form.noOfNights,
        description: form.description,
      });
      setFormSuccess(true);
      setTimeout(() => setFormSuccess(false), 5000);
    } catch (err: any) {
      setFormError(err?.response?.data?.error || "Something went wrong. Please try again or contact us on WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCountryChange = (countryName: string) => {
    const country = COUNTRIES.find((c) => c.name === countryName);
    let newMobile = form.mobileNo;
    if (country && country.code) {
      if (!form.mobileNo) {
        newMobile = country.code + " ";
      } else {
        const oldCountry = COUNTRIES.find((c) => c.name === form.country);
        if (oldCountry && oldCountry.code && form.mobileNo.startsWith(oldCountry.code)) {
          newMobile = form.mobileNo.replace(oldCountry.code, country.code);
        } else if (!form.mobileNo.startsWith("+")) {
          newMobile = country.code + " " + form.mobileNo;
        }
      }
    }
    setForm((prev) => ({ ...prev, country: countryName, mobileNo: newMobile }));
  };

  const getReturnDate = () => {
    if (!form.travelDate || !form.noOfNights) return null;
    const date = new Date(form.travelDate);
    if (isNaN(date.getTime())) return null;
    date.setDate(date.getDate() + parseInt(form.noOfNights, 10));
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div
      className="min-h-screen w-full"
      style={{
        background: "#07120E",
        color: "white",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <Navbar accent="#F4B942" glow="rgba(244,185,66,0.35)" />

      {/* Hero */}
      <section className="relative w-full overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(900px 500px at 80% 20%, rgba(244,185,66,0.18), transparent 60%), radial-gradient(700px 450px at 10% 80%, rgba(137,243,255,0.14), transparent 60%)",
          }}
        />
        <div className="relative max-w-[1400px] mx-auto px-6 md:px-8 pt-32 pb-16 md:pt-44 md:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2"
            style={{
              fontSize: 11,
              letterSpacing: "0.35em",
              color: "rgba(255,255,255,0.55)",
            }}
          >
            <span>HOME</span>
            <span style={{ color: "#F4B942" }}>›</span>
            <span>LET&apos;S CONNECT</span>
          </motion.div>

          <div className="grid md:grid-cols-12 gap-12 items-end mt-10">
            <div className="md:col-span-8">
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1, duration: 0.6 }}
                className="flex items-center gap-3 mb-6"
              >
                <div
                  style={{
                    width: 40,
                    height: 1,
                    background:
                      "linear-gradient(90deg, transparent, #F4B942)",
                  }}
                />
                <span
                  style={{
                    fontSize: 11,
                    letterSpacing: "0.4em",
                    color: "#F4B942",
                  }}
                >
                  CONTACT US
                </span>
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.8 }}
                style={{
                  fontFamily: "'Clash Display', sans-serif",
                  fontSize: "clamp(60px, 8.5vw, 124px)",
                  lineHeight: 0.94,
                  letterSpacing: "-0.04em",
                }}
              >
                Let&apos;s{" "}
                <span
                  style={{
                    background:
                      "linear-gradient(120deg, #F4B942 0%, #ffffff 50%, #89F3FF 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    fontStyle: "italic",
                  }}
                >
                  connect.
                </span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.6 }}
                className="mt-8 max-w-xl"
                style={{
                  fontSize: 16,
                  lineHeight: 1.75,
                  color: "rgba(255,255,255,0.72)",
                }}
              >
                Tell us a little about the journey you&apos;re imagining — or
                reach our Sri Lanka head office and European representatives
                directly.
              </motion.p>
            </div>
          </div>
        </div>
      </section>

      {/* Form + Contact us */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-8 pb-20">
        <div className="grid md:grid-cols-12 gap-8">
          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            onSubmit={handleSubmit}
            className="md:col-span-7 min-w-0 p-6 md:p-12 rounded-[32px] border"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
              borderColor: "rgba(255,255,255,0.10)",
            }}
          >
            <div
              className="flex items-center gap-3 mb-8"
              style={{
                fontSize: 11,
                letterSpacing: "0.4em",
                color: "#F4B942",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              YOUR BRIEF
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Field
                label="First name *"
                value={form.firstName}
                onChange={(v) => setForm({ ...form, firstName: v })}
                placeholder="Anjali"
                required
                pattern="[A-Za-z\s'-]+"
                title="Letters only, please"
              />
              <Field
                label="Last name *"
                value={form.lastName}
                onChange={(v) => setForm({ ...form, lastName: v })}
                placeholder="Perera"
                required
                pattern="[A-Za-z\s'-]+"
                title="Letters only, please"
              />

              <SelectField
                label="Country *"
                value={form.country}
                onChange={handleCountryChange}
                required
                options={[
                  { label: "Select Country", value: "" },
                  ...COUNTRIES.map((c) => ({ label: c.name, value: c.name })),
                ]}
              />
              <Field
                label="Mobile No *"
                value={form.mobileNo}
                onChange={(v) => setForm({ ...form, mobileNo: v })}
                placeholder="+94 77 123 4567"
                required
                pattern="[0-9+\s-]{7,}"
                title="A valid phone number (7+ digits)"
              />

              <Field
                label="Email address *"
                value={form.email}
                onChange={(v) => setForm({ ...form, email: v })}
                placeholder="anjali@email.com"
                type="email"
                required
              />

              <div className="min-w-0">
                <FieldLabel>No of guests *</FieldLabel>
                <div className="grid grid-cols-3 gap-2">
                  <SelectField
                    value={form.adults}
                    onChange={(v) => setForm({ ...form, adults: v })}
                    options={Array.from({ length: 50 }, (_, i) => ({
                      label: `${i + 1} Adults`,
                      value: `${i + 1}`,
                    }))}
                  />
                  <SelectField
                    value={form.children}
                    onChange={(v) => setForm({ ...form, children: v })}
                    options={Array.from({ length: 50 }, (_, i) => ({
                      label: `${i} Kids`,
                      value: `${i}`,
                    }))}
                  />
                  <SelectField
                    value={form.infants}
                    onChange={(v) => setForm({ ...form, infants: v })}
                    options={Array.from({ length: 20 }, (_, i) => ({
                      label: `${i} Infants`,
                      value: `${i}`,
                    }))}
                  />
                </div>
              </div>

              <div className="min-w-0">
                <FieldLabel>Location *</FieldLabel>
                <div className="grid grid-cols-2 gap-2">
                  {["Sri Lanka", "Maldives"].map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => handleLocationChange(loc)}
                      className="px-5 py-3.5 rounded-[18px] border transition-colors"
                      style={{
                        background: form.location === loc ? "rgba(244,185,66,0.15)" : "rgba(7,18,14,0.5)",
                        borderColor: form.location === loc ? "#F4B942" : "rgba(255,255,255,0.14)",
                        color: form.location === loc ? "#F4B942" : "white",
                        fontSize: 14,
                      }}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
              <SelectField
                label="Destination (Optional)"
                value={form.destination}
                onChange={(v) => setForm({ ...form, destination: v })}
                options={[
                  NOT_SURE_YET,
                  ...(form.location === "Sri Lanka" ? sriLankaPackages : maldivesResorts),
                ]}
              />

              <Field
                label="Travel date *"
                value={form.travelDate}
                onChange={(v) => setForm({ ...form, travelDate: v })}
                type="date"
                icon={Calendar}
                required
                min={new Date().toISOString().split("T")[0]}
              />

              <div className="min-w-0">
                <SelectField
                  label="No of nights *"
                  value={form.noOfNights}
                  onChange={(v) => setForm({ ...form, noOfNights: v })}
                  options={Array.from({ length: 50 }, (_, i) => ({
                    label: `${i + 1} Nights`,
                    value: `${i + 1}`,
                  }))}
                />
                <AnimatePresence>
                  {getReturnDate() && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="mt-2 text-right font-medium pr-1"
                      style={{ fontSize: 11, color: "#89F3FF" }}
                    >
                      Return date: {getReturnDate()}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-6">
              <FieldLabel>Description (Optional)</FieldLabel>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="A honeymoon, a milestone, a slow family week — anything you'd like us to know."
                rows={5}
                className="w-full bg-transparent outline-none px-5 py-4 rounded-[18px] border placeholder:text-white/35 text-white resize-none"
                style={{
                  fontSize: 14,
                  borderColor: "rgba(255,255,255,0.14)",
                  background: "rgba(7,18,14,0.5)",
                }}
              />
            </div>

            <div className="mt-8 flex items-center justify-between gap-6 flex-wrap">
              <div
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,0.5)",
                  lineHeight: 1.6,
                }}
              >
                We'll only use this to design your journey. No third-party
                sharing, ever.
              </div>
              <motion.button
                type="submit"
                disabled={isSubmitting || formSuccess}
                whileHover={!isSubmitting && !formSuccess ? { scale: 1.03 } : {}}
                whileTap={!isSubmitting && !formSuccess ? { scale: 0.97 } : {}}
                className="inline-flex items-center gap-3 pl-7 pr-3 py-3 rounded-full disabled:opacity-90"
                style={{
                  background: formSuccess ? "#22c55e" : "linear-gradient(135deg, #F4B942, #E8A923)",
                  color: formSuccess ? "#fff" : "#07120E",
                  fontSize: 13,
                  letterSpacing: "0.18em",
                  boxShadow: formSuccess ? "0 18px 50px rgba(34,197,94,0.35)" : "0 18px 50px rgba(244,185,66,0.35)",
                }}
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-[#07120E]/30 border-t-[#07120E] rounded-full animate-spin" />
                ) : formSuccess ? (
                  <>
                    SENT SUCCESSFULLY
                    <Check className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    INQUIRE NOW
                    <span
                      className="w-9 h-9 rounded-full flex items-center justify-center"
                      style={{ background: "#07120E", color: "#F4B942" }}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </>
                )}
              </motion.button>
            </div>
            {formError && (
              <div
                className="mt-4 text-right"
                style={{ fontSize: 12, color: "#f87171" }}
              >
                {formError}
              </div>
            )}
          </motion.form>

          {/* Contact us — Sri Lanka Head Office */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="md:col-span-5 min-w-0 flex flex-col gap-4"
          >
            <div
              className="p-8 rounded-[32px] border"
              style={{
                background:
                  "linear-gradient(180deg, rgba(244,185,66,0.10), rgba(7,18,14,0.6))",
                borderColor: "rgba(244,185,66,0.25)",
              }}
            >
              <div
                className="flex items-center gap-3 mb-3"
                style={{
                  fontSize: 11,
                  letterSpacing: "0.4em",
                  color: "#F4B942",
                }}
              >
                CONTACT US
              </div>
              <div
                style={{
                  fontFamily: "'Clash Display', sans-serif",
                  fontSize: 28,
                  lineHeight: 1.15,
                  color: "white",
                  letterSpacing: "-0.01em",
                }}
              >
                {SRI_LANKA_OFFICE.title}
              </div>
              <div
                className="mt-5 pt-5 border-t flex items-start gap-3"
                style={{ borderColor: "rgba(255,255,255,0.10)" }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    background: "rgba(244,185,66,0.12)",
                    border: "1px solid rgba(244,185,66,0.3)",
                  }}
                >
                  <MapPin className="w-4 h-4" style={{ color: "#F4B942" }} />
                </div>
                <address
                  className="not-italic"
                  style={{
                    fontSize: 14,
                    lineHeight: 1.65,
                    color: "rgba(255,255,255,0.78)",
                  }}
                >
                  {SRI_LANKA_OFFICE.addressLines.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </address>
              </div>
            </div>

            {CONTACT_CHANNELS.map((ch, i) => {
              const Icon = ch.icon;
              return (
                <motion.div
                  key={`${ch.label}-${ch.value}`}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: 0.12 + i * 0.06 }}
                  className="group flex items-center gap-4 p-5 rounded-[24px] border transition-colors hover:bg-white/[0.06]"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    borderColor: "rgba(255,255,255,0.10)",
                  }}
                >
                  <a
                    href={ch.href}
                    target={ch.external ? "_blank" : undefined}
                    rel={ch.external ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-4 flex-1 min-w-0"
                  >
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                      style={{
                        background: `${ch.accent}1f`,
                        border: `1px solid ${ch.accent}55`,
                      }}
                    >
                      <Icon className="w-5 h-5" style={{ color: ch.accent }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div
                        style={{
                          fontSize: 10,
                          letterSpacing: "0.28em",
                          color: "rgba(255,255,255,0.5)",
                        }}
                      >
                        {ch.label.toUpperCase()}
                      </div>
                      <div
                        className="mt-1 truncate"
                        style={{
                          fontFamily: "'Clash Display', sans-serif",
                          fontSize: 18,
                          color: "white",
                        }}
                      >
                        {ch.value}
                      </div>
                      <div
                        className="mt-0.5"
                        style={{
                          fontSize: 11,
                          color: "rgba(255,255,255,0.5)",
                        }}
                      >
                        {ch.note}
                      </div>
                    </div>
                  </a>
                  <div className="flex items-center gap-2 shrink-0">
                    {ch.secondaryAction && (
                      <a
                        href={ch.secondaryAction.href}
                        target={ch.secondaryAction.external ? "_blank" : undefined}
                        rel={ch.secondaryAction.external ? "noopener noreferrer" : undefined}
                        className="px-3 py-1.5 rounded-full border text-xs transition-colors hover:bg-white/10"
                        style={{
                          borderColor: "rgba(255,255,255,0.18)",
                          color: "rgba(255,255,255,0.85)",
                          letterSpacing: "0.08em",
                        }}
                      >
                        {ch.secondaryAction.label}
                      </a>
                    )}
                    <a
                      href={ch.href}
                      target={ch.external ? "_blank" : undefined}
                      rel={ch.external ? "noopener noreferrer" : undefined}
                      aria-label={`${ch.label}: ${ch.value}`}
                      className="w-10 h-10 rounded-full flex items-center justify-center border transition-colors hover:bg-white/10"
                      style={{
                        borderColor: "rgba(255,255,255,0.15)",
                        color: "rgba(255,255,255,0.75)",
                      }}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Our Representatives */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-8 pb-28">
        <div
          className="border-t pt-20"
          style={{ borderColor: "rgba(255,255,255,0.08)" }}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px w-8" style={{ background: "#F4B942" }} />
                <span
                  style={{
                    fontSize: 11,
                    letterSpacing: "0.35em",
                    color: "#F4B942",
                  }}
                >
                  GLOBAL PRESENCE
                </span>
              </div>
              <h2
                style={{
                  fontFamily: "'Clash Display', sans-serif",
                  fontSize: "clamp(32px, 4vw, 52px)",
                  lineHeight: 1.05,
                  letterSpacing: "-0.02em",
                  color: "white",
                }}
              >
                Our{" "}
                <span
                  style={{
                    background:
                      "linear-gradient(120deg, #F4B942, #ffffff, #89F3FF)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    fontStyle: "italic",
                  }}
                >
                  Representatives
                </span>
              </h2>
            </div>
            <p
              className="max-w-md"
              style={{
                fontSize: 14,
                lineHeight: 1.7,
                color: "rgba(255,255,255,0.58)",
              }}
            >
              Connect directly with our regional representatives across Europe
              for travel agency partnerships and private journey planning.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {REPRESENTATIVES.map((rep, i) => (
              <motion.div
                key={rep.region}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="p-8 rounded-[28px] border flex flex-col justify-between gap-6"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
                  borderColor: "rgba(255,255,255,0.10)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <span
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full"
                      style={{
                        background: `${rep.accent}18`,
                        border: `1px solid ${rep.accent}45`,
                        color: rep.accent,
                        fontSize: 10,
                        letterSpacing: "0.24em",
                        fontFamily: "'Clash Display', sans-serif",
                      }}
                    >
                      <Globe className="w-3.5 h-3.5" />
                      {rep.region.toUpperCase()}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontFamily: "'Clash Display', sans-serif",
                      fontSize: 28,
                      lineHeight: 1.15,
                      color: "white",
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {rep.name}
                  </h3>

                  <div className="mt-6 space-y-4">
                    <div className="flex items-start gap-3">
                      <MapPin
                        className="w-4 h-4 shrink-0 mt-1"
                        style={{ color: rep.accent }}
                      />
                      <address
                        className="not-italic"
                        style={{
                          fontSize: 14,
                          lineHeight: 1.65,
                          color: "rgba(255,255,255,0.72)",
                        }}
                      >
                        {rep.addressLines.map((line) => (
                          <div key={line}>{line}</div>
                        ))}
                      </address>
                    </div>

                    <a
                      href={`mailto:${rep.email}`}
                      className="flex items-center gap-3 text-white/85 hover:text-[#F4B942] transition-colors"
                      style={{ fontSize: 14 }}
                    >
                      <Mail
                        className="w-4 h-4 shrink-0"
                        style={{ color: rep.accent }}
                      />
                      <span className="truncate">{rep.email}</span>
                    </a>

                    {rep.phone && (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <a
                          href={rep.phone.telHref}
                          className="inline-flex items-center gap-2.5 text-white/85 hover:text-[#F4B942] transition-colors"
                          style={{ fontSize: 14 }}
                        >
                          <Phone
                            className="w-4 h-4 shrink-0"
                            style={{ color: rep.accent }}
                          />
                          <span>{rep.phone.display}</span>
                        </a>
                        <span
                          style={{
                            fontSize: 11,
                            color: "rgba(255,255,255,0.45)",
                          }}
                        >
                          ({rep.phone.note})
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className="pt-5 border-t flex flex-wrap items-center gap-3"
                  style={{ borderColor: "rgba(255,255,255,0.08)" }}
                >
                  <a
                    href={`mailto:${rep.email}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs transition-colors hover:bg-white/10"
                    style={{
                      borderColor: "rgba(255,255,255,0.16)",
                      color: "white",
                      letterSpacing: "0.08em",
                    }}
                  >
                    <Mail className="w-3.5 h-3.5" style={{ color: rep.accent }} />
                    Email
                  </a>
                  {rep.phone && (
                    <>
                      <a
                        href={rep.phone.telHref}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs transition-colors hover:bg-white/10"
                        style={{
                          borderColor: "rgba(255,255,255,0.16)",
                          color: "white",
                          letterSpacing: "0.08em",
                        }}
                      >
                        <Phone className="w-3.5 h-3.5" style={{ color: "#F4B942" }} />
                        Call
                      </a>
                      <a
                        href={rep.phone.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs transition-colors hover:bg-white/10"
                        style={{
                          borderColor: "rgba(37,211,102,0.35)",
                          color: "#25D366",
                          letterSpacing: "0.08em",
                        }}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-[1400px] mx-auto px-8 pb-32">
        <div className="grid md:grid-cols-12 gap-12 items-start">
          <div className="md:col-span-4 md:sticky md:top-32 self-start">
            <div
              className="flex items-center gap-3 mb-5"
              style={{
                fontSize: 11,
                letterSpacing: "0.4em",
                color: "#F4B942",
              }}
            >
              QUESTIONS, ANSWERED
            </div>
            <h2
              style={{
                fontFamily: "'Clash Display', sans-serif",
                fontSize: "clamp(36px, 4.5vw, 60px)",
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
              }}
            >
              Before you{" "}
              <span
                style={{
                  background:
                    "linear-gradient(120deg, #F4B942, #ffffff, #89F3FF)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  fontStyle: "italic",
                }}
              >
                send the form.
              </span>
            </h2>
          </div>
          <div className="md:col-span-8">
            {FAQS.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div
                  key={faq.q}
                  className="border-t last:border-b py-6"
                  style={{ borderColor: "rgba(255,255,255,0.08)" }}
                >
                  <button
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="w-full flex items-center justify-between gap-6 text-left"
                  >
                    <div
                      style={{
                        fontFamily: "'Clash Display', sans-serif",
                        fontSize: 22,
                        lineHeight: 1.25,
                        color: "white",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {faq.q}
                    </div>
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center border shrink-0"
                      style={{
                        borderColor: "rgba(244,185,66,0.4)",
                        color: "#F4B942",
                      }}
                    >
                      {open ? (
                        <Minus className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </div>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p
                          className="mt-5 max-w-2xl"
                          style={{
                            fontSize: 15,
                            lineHeight: 1.7,
                            color: "rgba(255,255,255,0.65)",
                          }}
                        >
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label
      className="block mb-2"
      style={{
        fontSize: 10,
        letterSpacing: "0.3em",
        color: "rgba(255,255,255,0.5)",
      }}
    >
      {children?.toString().toUpperCase()}
    </label>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  icon: Icon,
  required,
  pattern,
  title,
  min,
  max,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  icon?: any;
  required?: boolean;
  pattern?: string;
  title?: string;
  min?: string;
  max?: string;
}) {
  return (
    <div className="min-w-0">
      <FieldLabel>{label}</FieldLabel>
      <div
        className="flex items-center gap-3 px-5 py-3.5 rounded-[18px] border min-w-0 overflow-hidden"
        style={{
          background: "rgba(7,18,14,0.5)",
          borderColor: "rgba(255,255,255,0.14)",
        }}
      >
        {Icon && (
          <Icon
            className="w-4 h-4 shrink-0"
            style={{ color: "rgba(255,255,255,0.5)" }}
          />
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          pattern={pattern}
          title={title}
          min={min}
          max={max}
          className="bg-transparent outline-none flex-1 min-w-0 w-full placeholder:text-white/35 text-white [color-scheme:dark]"
          style={{ fontSize: 14 }}
        />
      </div>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  icon: Icon,
  className,
  required,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: (string | { label: string; value: string })[];
  icon?: any;
  className?: string;
  required?: boolean;
}) {
  const selectedOpt = options.find(
    (opt) => (typeof opt === "string" ? opt : opt.value) === value
  );
  const selectedLabel =
    typeof selectedOpt === "string" ? selectedOpt : selectedOpt?.label ?? value;

  return (
    <div className={`min-w-0 ${className ?? ""}`}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <div
        className="flex items-center gap-3 px-4 py-3.5 rounded-[18px] border min-w-0 overflow-hidden"
        style={{
          background: "rgba(7,18,14,0.5)",
          borderColor: "rgba(255,255,255,0.14)",
        }}
      >
        {Icon && (
          <Icon
            className="w-4 h-4 shrink-0"
            style={{ color: "rgba(255,255,255,0.5)" }}
          />
        )}
        <select
          value={value}
          title={selectedLabel}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          className="bg-transparent outline-none flex-1 min-w-0 w-full truncate text-white appearance-none cursor-pointer"
          style={{ fontSize: 14 }}
        >
          {options.map((opt) => {
            const val = typeof opt === "string" ? opt : opt.value;
            const lbl = typeof opt === "string" ? opt : opt.label;
            return (
              <option key={val} value={val} style={{ background: "#07120E" }}>
                {lbl}
              </option>
            );
          })}
        </select>
      </div>
    </div>
  );
}
