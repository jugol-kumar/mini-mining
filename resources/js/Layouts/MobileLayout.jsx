import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const MobileLayout = ({ children }) => {
    return (
        <div className="min-h-screen bg-gray-50 flex justify-center">
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="w-full max-w-[430px] bg-white min-h-screen shadow-2xl relative overflow-x-hidden"
            >
                {children}

                {/* Bottom Navigation Placeholder (for mobile feel) */}
                <div className="fixed bottom-0 w-full max-w-[430px] bg-white/80 backdrop-blur-md border-t border-gray-100 p-4 flex justify-around items-center z-40">
                    <a href="/" className="p-2 text-indigo-600">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
                    </a>
                    <a href="/withdraw" className="p-2 text-gray-400 hover:text-indigo-600 transition-colors">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                    </a>
                    <a href="/transactions" className="p-2 text-gray-400 hover:text-indigo-600 transition-colors">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                    </a>
                </div>
            </motion.div>
        </div>
    );
};

export default MobileLayout;
