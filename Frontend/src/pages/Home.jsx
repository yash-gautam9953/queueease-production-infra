import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  QrCode,
  Clock,
  Users,
  Smartphone,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

const Home = () => {
  const features = [
    {
      icon: QrCode,
      title: "QR Code System",
      description:
        "Generate unique QR codes for your shop. Customers can scan and join the queue instantly.",
    },
    {
      icon: Clock,
      title: "Real-Time Updates",
      description:
        "Live queue status updates for both shop owners and customers using Socket.IO.",
    },
    {
      icon: Users,
      title: "Easy Management",
      description:
        "Simple dashboard to manage your queue, track customers, and serve efficiently.",
    },
    {
      icon: Smartphone,
      title: "Mobile Friendly",
      description:
        "Works seamlessly on all devices. Customers can check status from anywhere.",
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="gradient-primary text-white py-20">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white">
              Smart Queue Management Made Simple
            </h1>
            <p className="text-xl mb-8 text-white/85">
              Eliminate long waiting lines and frustrated customers. Queue Ease
              brings modern queue management to your business.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="btn btn-hero no-hover px-8 py-4 text-lg"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="btn no-hover border border-white/35 bg-white/10 text-white px-8 py-4 text-lg"
              >
                Login
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold mb-4">Why Choose Queue Ease?</h2>
            <p className="text-xl text-gray-600">
              Everything you need to manage queues efficiently
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card no-hover text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
                  <feature.icon className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">
              Get started in three simple steps
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Register Your Shop",
                desc: "Create an account and set up your business profile",
              },
              {
                step: "2",
                title: "Generate QR Code",
                desc: "Get a unique QR code for your shop that customers can scan",
              },
              {
                step: "3",
                title: "Manage Queue",
                desc: "Start serving customers efficiently with real-time updates",
              },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card no-hover text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-500 text-white rounded-full text-2xl font-bold mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600 text-white">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <h2 className="text-4xl font-bold mb-4">
              Ready to Transform Your Queue?
            </h2>
            <p className="text-xl mb-8 text-white/90">
              Join hundreds of businesses already using Queue Ease
            </p>
            <Link
              to="/register"
              className="btn btn-hero no-hover px-8 py-4 text-lg"
            >
              Start Free Today
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
