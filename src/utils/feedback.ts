/**
 * Audio and Haptic feedback engine for NEXUS AI 100
 * Uses native Web Audio API (zero external assets) and Navigator Vibration API for Android.
 */

class FeedbackManager {
  private audioCtx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private hapticsEnabled: boolean = true;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const savedSound = localStorage.getItem('nexus_sound_enabled');
        if (savedSound !== null) {
          this.soundEnabled = savedSound === 'true';
        }
        const savedHaptics = localStorage.getItem('nexus_haptics_enabled');
        if (savedHaptics !== null) {
          this.hapticsEnabled = savedHaptics === 'true';
        }
      } catch (e) {
        // Fallback to default
      }
    }
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioContextClass =
        window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    try {
      localStorage.setItem('nexus_sound_enabled', String(enabled));
    } catch {}
  }

  public isHapticsEnabled(): boolean {
    return this.hapticsEnabled;
  }

  public setHapticsEnabled(enabled: boolean) {
    this.hapticsEnabled = enabled;
    try {
      localStorage.setItem('nexus_haptics_enabled', String(enabled));
    } catch {}
  }

  /**
   * Android Haptic Vibration
   */
  public triggerHaptic(type: 'light' | 'medium' | 'favorite' | 'launch' | 'execute' = 'light') {
    if (!this.hapticsEnabled || typeof window === 'undefined' || !('vibrate' in navigator)) {
      return;
    }

    try {
      switch (type) {
        case 'light':
          navigator.vibrate(12);
          break;
        case 'medium':
          navigator.vibrate(22);
          break;
        case 'favorite':
          navigator.vibrate([15, 30, 20]);
          break;
        case 'launch':
          navigator.vibrate([18, 35, 18]);
          break;
        case 'execute':
          navigator.vibrate([25, 40, 30]);
          break;
      }
    } catch {
      // Ignore vibration errors on unsupported hardware
    }
  }

  /**
   * Subtle Futuristic Cyber Click sound
   */
  public playClickSound() {
    if (!this.soundEnabled) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(850, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.035);

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    } catch {}
  }

  /**
   * Sleek Ascending Tool Opening chime
   */
  public playLaunchSound() {
    if (!this.soundEnabled) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {}
  }

  /**
   * Harmonious Dual-Chime for Favoriting
   */
  public playFavoriteSound() {
    if (!this.soundEnabled) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      [660, 990].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);

        gain.gain.setValueAtTime(0.045, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.07);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.07);
      });
    } catch {}
  }

  /**
   * High-tech Energy Confirmation Sound for Execution
   */
  public playExecuteSound() {
    if (!this.soundEnabled) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(1150, now + 0.12);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.12);
    } catch {}
  }

  /**
   * Unified trigger for simultaneous haptic + audio feedback
   */
  public feedback(action: 'click' | 'launch' | 'favorite' | 'execute') {
    switch (action) {
      case 'click':
        this.triggerHaptic('light');
        this.playClickSound();
        break;
      case 'launch':
        this.triggerHaptic('launch');
        this.playLaunchSound();
        break;
      case 'favorite':
        this.triggerHaptic('favorite');
        this.playFavoriteSound();
        break;
      case 'execute':
        this.triggerHaptic('execute');
        this.playExecuteSound();
        break;
    }
  }
}

export const feedback = new FeedbackManager();
