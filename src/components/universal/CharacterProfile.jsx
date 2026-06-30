'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { X } from 'lucide-react';

export default function CharacterProfile({ isOpen, onClose, character, language }) {
  const [isVisible, setIsVisible] = useState(false);

  const resolveLocalizedText = (value, fallback = '') => {
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value);
    }

    if (value && typeof value === 'object') {
      return value[language] || value.hu || value.en || value.de || Object.values(value)[0] || fallback;
    }

    return fallback;
  };

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      // Prevent body scroll when sidebar is open
      document.body.style.overflow = 'hidden';
    } else {
      // Restore body scroll when sidebar is closed
      document.body.style.overflow = 'unset';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose(), 300); // Wait for animation to complete
  };

  if (!isOpen) return null;

  const characterName = resolveLocalizedText(character?.name, 'Character');
  const characterImage = character?.image;
  const characterBio = resolveLocalizedText(character?.bio, '');
  const characterTitle = resolveLocalizedText(character?.title, '');
  const characterBackground = resolveLocalizedText(character?.background, '');

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-x-0 z-40 flex justify-center" style={{ top: '64px' }}>
          <div className="relative w-full max-w-[500px]" style={{ height: 'calc(100vh - 80px)' }}>
            {/* Backdrop (within app screen width) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
              onClick={handleClose}
            />

            {/* Sidebar - slides from right edge of app screen */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ 
                type: 'spring', 
                stiffness: 300, 
                damping: 30,
                duration: 0.4 
              }}
              className="absolute right-0 top-0 h-full w-full max-w-md bg-[#F6F1E7] shadow-2xl overflow-y-auto"
            >
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-stone-100 hover:bg-stone-200 transition-colors"
              aria-label="Close character profile"
            >
              <X size={24} className="text-stone-600" />
            </button>

            {/* Character Content */}
            <div className="p-6">
              {/* Character Image */}
              {characterImage && (
                <div className="text-center mb-6">
                  <div className="relative inline-block">
                    <Image
                      src={characterImage.startsWith('/') ? characterImage : `/images/characters/${characterImage}`}
                      alt={characterName}
                      width={200}
                      height={250}
                      className="rounded-2xl shadow-lg object-cover mx-auto"
                      style={{ maxHeight: '300px', maxWidth: '200px' }}
                      onError={(e) => {
                        console.error('Character profile image loading error:', e.target.src);
                        e.target.style.display = 'none';
                      }}
                    />
                    {/* Decorative frame */}
                    <div className="absolute -inset-2 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl -z-10 opacity-20" />
                  </div>
                </div>
              )}

              {/* Character Name */}
              <div className="text-center mb-6">
                <h2 className="text-3xl font-bold text-stone-800 mb-2">
                  {characterName}
                </h2>
                {characterTitle && (
                  <p className="text-lg text-amber-600 font-semibold">
                    {characterTitle}
                  </p>
                )}
                <div className="w-16 h-1 bg-amber-600 mx-auto mt-3 rounded-full" />
              </div>

              {/* Character Bio */}
              {characterBio && (
                <div className="mb-6">
                  <div className="prose prose-stone max-w-none">
                    <p className="text-stone-700 leading-relaxed text-[1.2rem] md:text-[1.35rem] font-semibold">
                      {characterBio}
                    </p>
                  </div>
                </div>
              )}

              {/* Character Background */}
              {characterBackground && (
                <div className="mb-6">
                  <div className="prose prose-stone max-w-none">
                    <div className="text-stone-700 leading-relaxed text-[1.2rem] md:text-[1.35rem] font-semibold space-y-3">
                      {characterBackground.split('\n\n').map((paragraph, index) => (
                        <p key={index}>
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Additional character info sections can be added here */}
              
              {/* Bottom spacing */}
              <div className="h-6" />
            </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}