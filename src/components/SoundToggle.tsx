import { useSyncExternalStore } from 'react';
import { play, setSoundEnabled, soundEnabled, subscribeSound } from '../audio/sfx';
import Icon from './Icons';

/** کلید روشن/خاموش کردن همه‌ی صداهای سایت؛ انتخاب کاربر در مرورگر ذخیره می‌شود. */
export default function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, soundEnabled);
  return (
    <button type="button" role="switch" aria-checked={on} aria-label="صدا" title={on ? 'خاموش کردن صدا' : 'روشن کردن صدا'} data-sfx="none"
      onClick={() => { setSoundEnabled(!on); if (!on) play('toggleOn'); }}
      className={`grid size-9 shrink-0 place-items-center rounded-full border border-line hover:bg-soft ${on ? 'text-brand' : 'text-muted'}`}>
      <Icon name={on ? 'sound' : 'mute'} />
    </button>
  );
}
