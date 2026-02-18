import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Shield, Lock, Eye, Server, Trash2, Bell } from "lucide-react";

const sections = [
  {
    Icon: Eye,
    title: "Information We Collect",
    content:
      "When you register as a shop owner, we collect your name, email address, business name, and a hashed version of your password. Customers who join a queue are assigned anonymous token numbers — we do not collect any personal data from customers beyond what their browser sends in a standard HTTP request.",
  },
  {
    Icon: Lock,
    title: "How We Use Your Information",
    content:
      "Your information is used solely to operate the Queue Ease service: authenticating your account, generating your shop QR code, managing your queue, and sending real-time updates via WebSocket. We do not sell, rent, or share your data with third parties for marketing purposes.",
  },
  {
    Icon: Server,
    title: "Data Storage & Security",
    content:
      "Account data is stored in a MongoDB database. Passwords are hashed with bcrypt before storage — we never store plaintext passwords. Communication between your browser and our servers is encrypted using HTTPS/WSS in production. We implement industry-standard security practices to protect your data.",
  },
  {
    Icon: Trash2,
    title: "Data Retention & Deletion",
    content:
      "Queue data (token numbers, waiting status) is transient and is cleared when you reset the queue each day. If you wish to delete your account and all associated data, please contact us at support@queueease.app and we will process your request within 7 business days.",
  },
  {
    Icon: Bell,
    title: "Cookies & Local Storage",
    content:
      "We use browser localStorage to save your authentication token, shop data, and customer queue tokens. This data stays on your device and is not transmitted to third parties. We do not use tracking cookies or third-party analytics scripts.",
  },
  {
    Icon: Shield,
    title: "Changes to This Policy",
    content:
      "We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated effective date. Continued use of Queue Ease after changes constitutes acceptance of the revised policy.",
  },
];

const PrivacyPolicy = () => {
  return (
    <div className="min-h-[calc(100vh-140px)] bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
      <div className="max-w-3xl mx-auto px-4 py-10 sm:py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white mb-4 shadow-lg">
            <Shield className="w-7 h-7" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Privacy Policy
          </h1>
          <p className="text-gray-500 text-sm">
            Last updated: February 9, 2026
          </p>
        </motion.div>

        {/* Intro */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-gray-600 text-sm sm:text-base leading-relaxed mb-8"
        >
          At Queue Ease, your privacy matters. This policy explains what
          information we collect, how we use it, and your rights regarding your
          data. By using our service you agree to the practices described below.
        </motion.p>

        {/* Sections */}
        <div className="space-y-5">
          {sections.map(({ Icon, title, content }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sm:p-6"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-emerald-50 flex-shrink-0">
                  <Icon className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900 text-sm sm:text-base mb-1.5">
                    {title}
                  </h2>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {content}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Contact */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-10 text-center text-sm text-gray-500"
        >
          Questions? Contact us at{" "}
          <a
            href="mailto:support@queueease.app"
            className="text-primary-600 font-medium"
          >
            support@queueease.app
          </a>
        </motion.div>

        <div className="text-center mt-6">
          <Link to="/" className="text-sm text-primary-600 font-medium">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
