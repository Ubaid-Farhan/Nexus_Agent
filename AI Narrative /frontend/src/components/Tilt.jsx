import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'framer-motion';

// Card that leans toward the cursor and carries a soft light under it. Flat on touch / reduced motion.
export default function Tilt({ children, className = '', max = 5 }) {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 160, damping: 18 });
  const sy = useSpring(py, { stiffness: 160, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const gx = useTransform(sx, [0, 1], [0, 100]);
  const gy = useTransform(sy, [0, 1], [0, 100]);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(232,51,109,0.16), transparent 60%)`;
  const still = () => window.matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches;

  return (
    <motion.div className={`relative ${className}`} style={{ rotateX, rotateY, transformPerspective: 900 }}
      onMouseMove={(e) => {
        if (still()) return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
      }}
      onMouseLeave={() => { px.set(0.5); py.set(0.5); }}>
      {children}
      <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: glow }} />
    </motion.div>
  );
}
