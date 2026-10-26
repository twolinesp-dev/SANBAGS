"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import { Send } from "lucide-react";
import { useImages } from "./ImageProvider";

export default function ContactSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const { content } = useImages();

  const onSubmit = async (data: any) => {
    try {
      const existing = localStorage.getItem("sanbags_messages");
      const messages = existing ? JSON.parse(existing) : [];
      const newMessage = {
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        ...data
      };
      messages.unshift(newMessage);
      localStorage.setItem("sanbags_messages", JSON.stringify(messages));
      window.dispatchEvent(new Event("messages-updated"));
    } catch (e) {
      console.error("Failed to save message locally:", e);
    }
    
    console.log("Form submitted: ", data);
    alert("Message sent successfully! Our team will contact you soon.");
    reset();
  };

  return (
    <section id="contact" className="py-24 relative z-10 bg-dusty-taupe/15">
      <div className="max-w-4xl mx-auto px-6" ref={ref}>
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-outfit font-bold text-4xl md:text-5xl mb-4 text-dark-text">{content?.contactTitle || "Get In Touch"}</h2>
          <div className="w-24 h-1 bg-brand-gold mx-auto rounded-full mb-8" />
          <p className="text-mid-text text-lg whitespace-pre-line">{content?.contactDesc || "Interested in bulk orders, custom requirements, or distributorship? Drop us a line."}</p>
        </motion.div>

        <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
           transition={{ duration: 0.6, delay: 0.2 }}
           className="bg-white p-8 md:p-12 rounded-3xl border border-dusty-taupe/20 shadow-xl shadow-dusty-taupe/10 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold/5 blur-[100px] rounded-full pointer-events-none" />
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-mid-text mb-2">Your Name</label>
                <input 
                  {...register("name", { required: true })}
                  className="w-full bg-light-gray/50 border border-dusty-taupe/30 rounded-xl px-4 py-3 text-dark-text focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition-all placeholder:text-dusty-taupe"
                  placeholder="John Doe"
                />
                {errors.name && <span className="text-red-500 text-xs mt-1 block">Name is required</span>}
              </div>
              <div>
                <label className="block text-sm font-medium text-mid-text mb-2">Phone Number</label>
                <input 
                  {...register("phone", { required: true })}
                  className="w-full bg-light-gray/50 border border-dusty-taupe/30 rounded-xl px-4 py-3 text-dark-text focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition-all placeholder:text-dusty-taupe"
                  placeholder="+91 98467 77622"
                />
                {errors.phone && <span className="text-red-500 text-xs mt-1 block">Phone is required</span>}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-mid-text mb-2">Your Message</label>
              <textarea 
                {...register("message", { required: true })}
                rows={4}
                className="w-full bg-light-gray/50 border border-dusty-taupe/30 rounded-xl px-4 py-3 text-dark-text focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition-all resize-none placeholder:text-dusty-taupe"
                placeholder="How can we help you?"
              ></textarea>
              {errors.message && <span className="text-red-500 text-xs mt-1 block">Message is required</span>}
            </div>

            <button 
              type="submit"
              className="w-full py-4 rounded-xl bg-muted-brown text-white font-bold text-lg hover:bg-brand-gold transition-colors flex justify-center items-center gap-2 shadow-lg shadow-muted-brown/20"
            >
              Send Message <Send size={20} />
            </button>
          </form>
        </motion.div>
      </div>


    </section>
  );
}
