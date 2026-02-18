import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  HelpCircle,
  BookOpen,
  MessageCircle,
  QrCode,
  Users,
  RotateCcw,
  ChevronRight,
  Mail,
} from "lucide-react";

const faqs = [
  {
    q: "How do I create a shop queue?",
    a: "Register your business on Queue Ease, and a unique QR code will be generated automatically. Print it and display it at your counter — customers scan it to join the queue.",
  },
  {
    q: "How do customers join?",
    a: "Customers scan your shop's QR code with any camera app. It opens a web page where they tap 'Get Token' to receive a queue number instantly — no app install needed.",
  },
  {
    q: "What does 'Next Customer' do?",
    a: "Tapping 'Next Customer' on the admin dashboard advances the queue — it marks the current token as served and moves to the next waiting customer. All connected customers see the update in real time.",
  },
  {
    q: "Can I reset the queue?",
    a: "Yes. The 'Reset Queue' button on your dashboard sets all counters back to zero, deletes waiting tokens, and notifies every connected customer. Use it at the start of each day.",
  },
  {
    q: "Does the customer need to install an app?",
    a: "No. Queue Ease is a web app — it works right in the browser. Customers just scan the QR code and they're in the queue.",
  },
  {
    q: "Why do I see the same token in multiple browser tabs?",
    a: "Tokens are saved per browser profile. If you open the same URL in multiple tabs of the same browser, they share the same token. Use Incognito or a different browser to test separate customers.",
  },
];

const HelpCenter = () => {
  return (
    <div className="min-h-[calc(100vh-140px)] bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
      <div className="max-w-4xl mx-auto px-4 py-10 sm:py-16">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 text-white mb-4 shadow-lg">
            <HelpCircle className="w-7 h-7" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Help Center
          </h1>
          <p className="text-gray-500 text-sm sm:text-base max-w-md mx-auto">
            Everything you need to know about using Queue Ease for your business
            or as a customer.
          </p>
        </motion.div>

        {/* Quick-start cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {[
            {
              Icon: QrCode,
              title: "Setup QR",
              desc: "Register → get QR → print it",
              color: "text-sky-600",
              bg: "bg-sky-50 border-sky-100",
            },
            {
              Icon: Users,
              title: "Manage Queue",
              desc: "Tap Next Customer to advance",
              color: "text-purple-600",
              bg: "bg-purple-50 border-purple-100",
            },
            {
              Icon: RotateCcw,
              title: "Daily Reset",
              desc: "Reset at the start of each day",
              color: "text-orange-600",
              bg: "bg-orange-50 border-orange-100",
            },
          ].map(({ Icon, title, desc, color, bg }) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-xl border p-5 ${bg}`}
            >
              <Icon className={`w-6 h-6 ${color} mb-2`} />
              <h3 className="font-semibold text-gray-900 text-sm mb-1">
                {title}
              </h3>
              <p className="text-xs text-gray-600">{desc}</p>
            </motion.div>
          ))}
        </div>

        {/* FAQ */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="flex items-center gap-2 mb-5">
            <BookOpen className="w-5 h-5 text-primary-600" />
            <h2 className="text-xl font-bold text-gray-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map(({ q, a }, i) => (
              <details
                key={i}
                className="group bg-white border border-gray-100 rounded-xl shadow-sm"
              >
                <summary className="flex items-center justify-between px-5 py-4 cursor-pointer select-none list-none">
                  <span className="font-medium text-sm sm:text-base text-gray-800">
                    {q}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400 transition-transform group-open:rotate-90" />
                </summary>
                <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">
                  {a}
                </div>
              </details>
            ))}
          </div>
        </motion.div>

        {/* Contact CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-10 text-center bg-white rounded-2xl border border-gray-100 shadow-sm p-8"
        >
          <MessageCircle className="w-8 h-8 text-primary-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            Still need help?
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            We're here to help. Reach out and we'll get back to you as soon as
            possible.
          </p>
          <a
            href="mailto:support@queueease.app"
            className="btn inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{
              background: "linear-gradient(135deg, #0ea5e9 0%, #a855f7 100%)",
            }}
          >
            <Mail className="w-4 h-4" />
            Contact Support
          </a>
        </motion.div>

        {/* Back link */}
        <div className="text-center mt-8">
          <Link to="/" className="text-sm text-primary-600 font-medium">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HelpCenter;
