import { Link } from 'react-router-dom';
import { ChefHat, Instagram, Twitter, Facebook, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-dark-800/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center">
                <ChefHat size={20} className="text-white" />
              </div>
              <span className="font-display font-bold text-xl text-white">Bite<span className="text-gradient">Speed</span></span>
            </Link>
            <p className="text-white/50 text-sm leading-relaxed">Lightning-fast food delivery. Fresh ingredients, bold flavours, delivered to your door.</p>
            <div className="flex gap-3 mt-4">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-white/5 hover:bg-brand-500/20 hover:text-brand-400 flex items-center justify-center text-white/50 transition-all">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
          {[
            { title: 'Quick Links', links: [['Menu', '/menu'], ['Deals', '/menu?featured=true'], ['Track Order', '/orders']] },
            { title: 'Account', links: [['Sign In', '/'], ['Register', '/'], ['Order History', '/orders'], ['Profile', '/dashboard']] },
            { title: 'Support', links: [['Contact Us', '#'], ['FAQ', '#'], ['Privacy Policy', '#'], ['Terms of Service', '#']] },
          ].map(section => (
            <div key={section.title}>
              <h4 className="font-display font-semibold text-white mb-4">{section.title}</h4>
              <ul className="space-y-2">
                {section.links.map(([label, path]) => (
                  <li key={label}>
                    <Link to={path} className="text-white/50 hover:text-brand-400 text-sm transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/5 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-white/30 text-sm">© {new Date().getFullYear()} BiteSpeed. All rights reserved.</p>
          <div className="flex items-center gap-2 text-white/30 text-sm">
            <Mail size={14} />
            <span>hello@bitespeed.com</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
