import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useLang } from '../lib/i18n';

// Line icons, 24×24 grid, 1.6 stroke.
const paths = {
  back: <Path d="M15 6l-6 6 6 6" />,
  chevDown: <Path d="M6 9l6 6 6-6" />,
  bell: (
    <>
      <Path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9" />
      <Path d="M10.3 21a1.94 1.94 0 003.4 0" />
    </>
  ),
  plus: <Path d="M12 5v14M5 12h14" />,
  pay: <Path d="M7 17L17 7M8 7h9v9" />,
  request: <Path d="M17 7L7 17M16 17H7V8" />,
  split: <Path d="M12 21v-8l-6-6M12 13l6-6M6 4v3h3M18 4v3h-3" />,
  dots: (
    <>
      <Circle cx={5} cy={12} r={1.2} />
      <Circle cx={12} cy={12} r={1.2} />
      <Circle cx={19} cy={12} r={1.2} />
    </>
  ),
  home: <Path d="M3 10l9-7 9 7v10a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" />,
  users: (
    <>
      <Circle cx={9} cy={8} r={3.5} />
      <Path d="M2.5 20a6.5 6.5 0 0113 0" />
      <Path d="M16 4.5a3.5 3.5 0 010 7M18 14a6 6 0 013.5 6" />
    </>
  ),
  chart: (
    <>
      <Rect x={3} y={3} width={18} height={18} rx={4} />
      <Path d="M8 16v-4M12 16V8M16 16v-6" />
    </>
  ),
  user: (
    <>
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4 21a8 8 0 0116 0" />
    </>
  ),
  copy: (
    <>
      <Rect x={9} y={9} width={11} height={11} rx={2} />
      <Path d="M5 15V5a2 2 0 012-2h10" />
    </>
  ),
  info: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 11v5M12 8h.01" />
    </>
  ),
  download: <Path d="M12 4v12M6 10l6 6 6-6M4 20h16" />,
  file: (
    <>
      <Path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
      <Path d="M14 3v5h5" />
    </>
  ),
  close: <Path d="M6 6l12 12M18 6L6 18" />,
  check: <Path d="M5 12l5 5 9-10" />,
  share: (
    <>
      <Path d="M12 3v12M7 8l5-5 5 5" />
      <Path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" />
    </>
  ),
  camera: (
    <>
      <Path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <Circle cx={12} cy={13} r={3.5} />
    </>
  ),
  clock: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7v5l3 2" />
    </>
  ),
  lock: (
    <>
      <Rect x={5} y={11} width={14} height={10} rx={2} />
      <Path d="M8 11V8a4 4 0 018 0v3" />
    </>
  ),
  search: (
    <>
      <Circle cx={11} cy={11} r={7} />
      <Path d="M20 20l-3.5-3.5" />
    </>
  ),
  message: <Path d="M4 5h16v11H8l-4 4z" />,
  flag: <Path d="M5 21V4M5 4h11l-2 4 2 4H5" />,
  xCircle: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M9 9l6 6M15 9l-6 6" />
    </>
  ),
  minus: <Path d="M5 12h14" />,
  globe: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
    </>
  ),
};

export type IconName = keyof typeof paths;

// Icons that point a direction flip in Arabic.
const mirrored: IconName[] = ['back', 'pay', 'request'];

export function Icon({
  name,
  size = 20,
  color = 'currentColor',
  stroke = 1.6,
}: {
  name: IconName;
  size?: number;
  color?: string;
  stroke?: number;
}) {
  const { isRTL } = useLang();
  const flip = isRTL && mirrored.includes(name);
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={flip ? { transform: [{ scaleX: -1 }] } : undefined}
    >
      {paths[name]}
    </Svg>
  );
}
