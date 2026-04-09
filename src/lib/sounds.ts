import { Howl } from 'howler';

const sounds = {
  click: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'] }),
  hover: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'], volume: 0.5 }),
  glitch: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2557/2557-preview.mp3'] }),
  transition: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2562/2562-preview.mp3'] }),
  success: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/595/595-preview.mp3'] }),
  error: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2538/2538-preview.mp3'] }),
};

export const playSound = (name: keyof typeof sounds) => {
  sounds[name].play();
};
