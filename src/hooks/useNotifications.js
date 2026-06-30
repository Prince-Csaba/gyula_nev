import { useState, useEffect } from 'react';

export const useNotifications = () => {
  const [permission, setPermission] = useState('default');
  const [isSupported, setIsSupported] = useState(false);
  const [serviceWorkerRegistration, setServiceWorkerRegistration] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if notifications are supported
    const notificationSupported = 'Notification' in window;
    const serviceWorkerSupported = 'serviceWorker' in navigator;
    const mobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    setIsSupported(notificationSupported);
    setIsMobile(mobile);
    
    console.log('=== NOTIFICATION SUPPORT CHECK ===');
    console.log('Notification in window:', notificationSupported);
    console.log('ServiceWorker in navigator:', serviceWorkerSupported);
    console.log('Is mobile device:', mobile);
    console.log('User agent:', navigator.userAgent);
    console.log('Current protocol:', window.location.protocol);
    console.log('Is HTTPS:', window.location.protocol === 'https:');
    
    if (notificationSupported) {
      console.log('Initial permission:', Notification.permission);
      setPermission(Notification.permission);
    }

    // Register service worker for enhanced notifications (optional)
    if (serviceWorkerSupported) {
      navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      })
        .then((registration) => {
          console.log('SW registered successfully: ', registration);
          setServiceWorkerRegistration(registration);
        })
        .catch((registrationError) => {
          console.error('SW registration failed: ', registrationError);
          // Continue without service worker - basic notifications will still work
        });
    }
  }, []);

  const requestPermission = async () => {
    if (!isSupported) {
      console.error('Notifications not supported');
      alert('❌ Notifications are not supported in this browser.\n\nPlease try using Chrome, Firefox, Safari, or Edge.');
      return false;
    }

    // For mobile, ensure service worker is ready before requesting permission
    if (isMobile && 'serviceWorker' in navigator) {
      try {
        console.log('Waiting for service worker to be ready...');
        await navigator.serviceWorker.ready;
        console.log('✅ Service worker is ready');
      } catch (error) {
        console.error('Service worker not ready:', error);
      }
    }

    try {
      console.log('Current permission state:', Notification.permission);
      console.log('Requesting notification permission...');
      
      // Request permission
      const permission = await Notification.requestPermission();
      console.log('Permission result:', permission);
      
      if (permission === 'granted') {
        console.log('✅ Notification permission granted!');
        setPermission(permission);
        return true;
      } else if (permission === 'denied') {
        console.error('❌ Notification permission denied');
        alert('❌ Notification permission was denied.\n\nTo enable notifications:\n1. Click the lock/info icon in the address bar\n2. Allow notifications\n3. Refresh the page');
        setPermission(permission);
        return false;
      } else {
        console.warn('⚠️ Notification permission dismissed');
        alert('⚠️ Notification permission was dismissed.\n\nPlease click "Allow" when prompted to receive program reminders.');
        setPermission(permission);
        return false;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      alert(`❌ Error requesting notification permission: ${error.message}`);
      return false;
    }
  };

  const scheduleNotification = (program, language = 'hu') => {
    if (!isSupported || permission !== 'granted') return;

    const now = new Date();
    const [hours, minutes] = program.time.split(':').map(Number);
    
    // Create today's program time
    const programTime = new Date();
    programTime.setHours(hours, minutes, 0, 0);
    
    // If program time has passed today, schedule for tomorrow
    if (programTime <= now) {
      programTime.setDate(programTime.getDate() + 1);
    }

    // Notify 10 minutes before
    const notificationTime = new Date(programTime.getTime() - 10 * 60 * 1000);
    const timeUntilNotification = notificationTime.getTime() - now.getTime();

    if (timeUntilNotification > 0) {
      const timeoutId = setTimeout(() => {
        const title = 'Past Compass - Program Reminder';
        const body = `${program.name[language] || program.name.hu} starts in 10 minutes at ${program.location[language] || program.location.hu}`;
        
        console.log('Showing notification:', title);
        
        try {
          // Use appropriate notification method based on device
          if (isMobile && serviceWorkerRegistration) {
            console.log('Showing mobile service worker notification:', title);
            
            // Mobile: use service worker notification
            serviceWorkerRegistration.showNotification(title, {
              body: body,
              icon: '/icon/android-icon-192x192.png',
              badge: '/icon/android-icon-96x96.png',
              tag: `program-${program.id}-${Date.now()}`, // Unique tag to prevent spam
              requireInteraction: true,
              silent: false,
              vibrate: [200, 100, 200],
              data: { 
                programId: program.id, 
                language, 
                type: 'program-reminder',
                url: `/${language}/programs`,
                userTriggered: false
              },
              actions: [
                { action: 'view', title: 'View Program' },
                { action: 'dismiss', title: 'Dismiss' }
              ]
            }).then(() => {
              console.log('✅ Program notification sent successfully');
            }).catch(error => {
              console.error('❌ Service worker notification failed:', error);
            });
            
          } else if (!isMobile) {
            console.log('Showing desktop notification:', title);
            
            // Desktop: use regular notification
            const notification = new Notification(title, {
              body: body,
              icon: '/icon/android-icon-192x192.png',
              badge: '/icon/android-icon-96x96.png',
              tag: `program-${program.id}-${Date.now()}`, // Unique tag to prevent spam
              requireInteraction: false, // Less aggressive on desktop
              silent: false,
              data: { 
                programId: program.id, 
                language, 
                type: 'program-reminder',
                userTriggered: false
              }
            });

            // Handle notification events
            notification.onshow = () => {
              console.log('✅ Program notification shown');
            };
            
            notification.onerror = (error) => {
              console.error('❌ Program notification error:', error);
            };
            
            notification.onclick = () => {
              console.log('✅ Program notification clicked');
              notification.close();
              // Focus window and optionally navigate
              if (typeof window !== 'undefined') {
                window.focus();
              }
            };

            // Auto-close after 20 seconds to be less intrusive
            setTimeout(() => {
              notification.close();  
            }, 20000);
            
          } else {
            console.error('❌ Mobile notification requires service worker');
          }

        } catch (error) {
          console.error('Error creating program notification:', error);
        }
      }, timeUntilNotification);

      // Store timeout ID for potential cancellation
      const existingTimeouts = JSON.parse(localStorage.getItem('notificationTimeouts') || '[]');
      existingTimeouts.push({ programId: program.id, timeoutId, time: program.time });
      localStorage.setItem('notificationTimeouts', JSON.stringify(existingTimeouts));

      return true;
    }

    return false;
  };

  const scheduleAllPrograms = (programs, language = 'hu') => {
    if (!isSupported || permission !== 'granted') return;

    programs.forEach(program => {
      scheduleNotification(program, language);
    });

    // Store in localStorage for persistence
    localStorage.setItem('scheduledPrograms', JSON.stringify({
      programs: programs.map(p => p.id),
      language,
      timestamp: Date.now()
    }));
  };

  const sendTestNotification = async () => {
    console.log('=== NOTIFICATION TEST DEBUG ===');
    console.log('isSupported:', isSupported);
    console.log('permission:', permission);
    console.log('isMobile:', isMobile);
    console.log('serviceWorkerRegistration:', serviceWorkerRegistration ? 'Available' : 'Not available');
    console.log('Protocol:', window.location.protocol);
    console.log('Origin:', window.location.origin);
    
    if (!isSupported) {
      const message = 'Notifications are not supported in this browser.\n\n' +
        (isMobile ? 
          'For mobile:\n• Use Chrome, Firefox, Safari, or Samsung Browser\n• Make sure you\'re on HTTPS (not HTTP)' :
          'Please try using Chrome, Firefox, Safari, or Edge.');
      console.error('❌ Notifications not supported');
      alert('❌ ' + message);
      return;
    }
    
    if (permission !== 'granted') {
      const message = `Notification permission: ${permission}\n\n` +
        (isMobile ?
          'Mobile browsers need permission first:\n1. Look for a notification icon in the address bar\n2. Tap "Allow"\n3. If no prompt appeared, check browser settings' :
          'Please allow notifications:\n1. Click the lock/info icon in address bar\n2. Set notifications to "Allow"\n3. Refresh the page');
      console.error('❌ Notification permission not granted:', permission);
      alert('❌ ' + message);
      return;
    }

    try {
      console.log('✅ Creating test notification...');
      
      // Add user interaction check to prevent spam detection
      if (!document.hasFocus()) {
        console.warn('⚠️ Page not in focus - this may affect notification delivery');
      }
      
      // Create a simple, reliable notification
      // Mobile browsers require service worker notifications
      if (isMobile && serviceWorkerRegistration) {
        console.log('Using service worker notification for mobile...');
        
        await serviceWorkerRegistration.showNotification('🎉 Past Compass Test', {
          body: 'Great! Mobile notifications are working. You\'ll get reminders 10 minutes before programs start.',
          icon: '/icon/android-icon-192x192.png',
          badge: '/icon/android-icon-96x96.png',
          requireInteraction: true,
          silent: false,
          tag: 'test-notification-' + Date.now(), // Unique tag to prevent spam detection
          data: { type: 'test', timestamp: Date.now(), userTriggered: true },
          vibrate: [200, 100, 200],
          renotify: false, // Don't re-notify for same tag
          actions: [
            { action: 'ok', title: 'Got it!' }
          ]
        });
        
        console.log('✅ Service worker notification sent successfully');
        
      } else if (!isMobile) {
        console.log('Using regular notification for desktop...');
        
        // Desktop: use regular notification
        const notification = new Notification('🎉 Past Compass Test', {
          body: 'Perfect! Notifications are working. You will receive reminders 10 minutes before programs start.',
          icon: '/icon/android-icon-192x192.png',
          badge: '/icon/android-icon-96x96.png',
          requireInteraction: false, // Less aggressive on desktop
          silent: false,
          tag: 'test-notification-' + Date.now(), // Unique tag
          data: { type: 'test', timestamp: Date.now(), userTriggered: true }
        });

        console.log('✅ Test notification created successfully:', notification);
        
        notification.onshow = () => {
          console.log('✅ Test notification is showing');
        };
        
        notification.onerror = (error) => {
          console.error('❌ Test notification error:', error);
        };

        notification.onclick = () => {
          console.log('✅ Test notification clicked');
          window.focus();
          notification.close();
        };

        // Auto close after 6 seconds to be less annoying
        setTimeout(() => {
          notification.close();
          console.log('✅ Test notification auto-closed');
        }, 6000);
        
      } else {
        // Mobile but no service worker - show error
        console.error('❌ Mobile device requires service worker for notifications');
        alert('❌ Mobile notifications require service worker.\n\nPlease refresh the page and wait a moment for setup to complete.');
        return;
      }
    } catch (error) {
      console.error('❌ Error creating test notification:', error);
      const message = `Notification error: ${error.message}\n\n` +
        (isMobile ?
          'Mobile troubleshooting:\n• Try refreshing the page\n• Wait for service worker to load\n• Check if you\'re on HTTPS\n• Clear browser cache' :
          'Troubleshooting:\n• Refresh the page\n• Check browser notification settings\n• Try incognito/private mode');
      alert('❌ ' + message);
    }
  };

  return {
    permission,
    isSupported,
    isMobile,
    requestPermission,
    scheduleNotification,
    scheduleAllPrograms,
    sendTestNotification
  };
};