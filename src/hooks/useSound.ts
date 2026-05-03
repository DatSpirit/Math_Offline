import { useEffect, useRef, useCallback } from 'react';
import { Howl } from 'howler';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Capacitor } from '@capacitor/core';

/**
 * Local Sound Assets
 * These files must be placed in /public/sounds/ directory
 */
const SOUNDS = {
  click: '/sounds/click.mp3',
  place: '/sounds/place.mp3',
  submit: '/sounds/submit.mp3',
  win: '/sounds/win.mp3',
  loss: '/sounds/loss.mp3',
  combo: '/sounds/click.mp3', // Fallback to click if not provided
  timer: '/sounds/timer.mp3',
  drawer_open: '/sounds/click.mp3',
  drawer_close: '/sounds/click.mp3',
  reward: '/sounds/win.mp3',
  upgrade: '/sounds/win.mp3',
  bgm: '/sounds/bgm.mp3',
};

type SoundName = keyof typeof SOUNDS;

import { usePlayerStore } from '../store/playerStore';

export function useSound() {
  const soundsRef = useRef<Record<string, Howl>>({});
  const { isMuted } = usePlayerStore();

  useEffect(() => {
    const currentSounds = soundsRef.current;
    
    Object.entries(SOUNDS).forEach(([name, url]) => {
      currentSounds[name] = new Howl({
        src: [url],
        volume: name === 'bgm' ? 0.3 : 0.5, // Standard volume, let sync effect handle mute
        preload: true,
        loop: name === 'bgm',
        onloaderror: (_id, err) => {
            console.warn(`Vui lòng kiểm tra file: public${url}`, err);
        }
      });
    });

    return () => {
      Object.values(currentSounds).forEach(s => s.unload());
    };
  }, []);

  // Sync mute state
  useEffect(() => {
    const bgm = soundsRef.current['bgm'];
    if (bgm) {
      bgm.volume(isMuted ? 0 : 0.3);
    }
    // Also mute all other effects if needed, or just BGM
    // For now, let's mute everything if isMuted is true
    Object.entries(soundsRef.current).forEach(([name, sound]) => {
      if (name !== 'bgm') {
        sound.volume(isMuted ? 0 : 0.5);
      }
    });
  }, [isMuted]);

  const playSound = useCallback((name: SoundName, volume?: number) => {
    const sound = soundsRef.current[name];
    if (sound) {
      if (volume !== undefined) sound.volume(volume);
      sound.play();

      // Native Haptics
      if (Capacitor.isNativePlatform()) {
        switch (name) {
          case 'win':
          case 'reward':
          case 'upgrade':
            Haptics.impact({ style: ImpactStyle.Heavy });
            break;
          case 'loss':
            Haptics.notification({ type: NotificationType.Error }); 
            break;


          case 'submit':
          case 'place':
            Haptics.impact({ style: ImpactStyle.Medium });
            break;
          case 'click':
          case 'timer':
            Haptics.impact({ style: ImpactStyle.Light });
            break;
          default:
            break;
        }
      }
    }
  }, []);


  const playBGM = useCallback(() => {
    const bgm = soundsRef.current['bgm'];
    if (bgm && !bgm.playing()) {
      bgm.play();
    }
  }, []);

  const stopBGM = useCallback(() => {
    const bgm = soundsRef.current['bgm'];
    if (bgm) {
      bgm.stop();
    }
  }, []);

  const stopSound = useCallback((name: SoundName) => {
    const sound = soundsRef.current[name];
    if (sound) {
      sound.stop();
    }
  }, []);

  const fadeOutSound = useCallback((name: SoundName, duration: number = 1000) => {
    const sound = soundsRef.current[name];
    if (sound && sound.playing()) {
      sound.fade(sound.volume(), 0, duration);
      setTimeout(() => sound.stop(), duration);
    }
  }, []);
  const setBGMVolume = useCallback((volume: number) => {
    const bgm = soundsRef.current['bgm'];
    if (bgm) {
      bgm.volume(volume);
    }
  }, []);

  return { playSound, stopSound, fadeOutSound, playBGM, stopBGM, setBGMVolume };
}
