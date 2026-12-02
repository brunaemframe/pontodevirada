import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
  MotionValue,
} from 'framer-motion';
import { X, ArrowUpRight, CheckCircle2, Send, Sparkles } from 'lucide-react';
import { Renderer, Program, Mesh, Color, Triangle } from 'ogl';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface ServiceItem {
  number: string;
  title: string;
  description: string;
}

type ProjectMockupId =
  | 'veloce-estoque'
  | 'veloce-simulador'
  | 'veloce-hero'
  | 'horizonte-vitrine'
  | 'horizonte-tour'
  | 'horizonte-hero';

interface ProjectItem {
  number: string;
  title: string;
  category: string;
  description: string;
  year: string;
  deliverables: string[];
  col1Img1: string;
  col1Img2: string;
  col2Img: string;
  col1Mockup1?: ProjectMockupId;
  col1Mockup2?: ProjectMockupId;
  col2Mockup?: ProjectMockupId;
  liveUrl?: string;
}

interface DemoItem {
  id: string;
  brand: string;
  navItems: string[];
  navCta: string;
  eyebrow?: string;
  headline: string;
  subtitle: string;
  cta: string;
  layout: 'left' | 'center' | 'bottom-left';
  theme: 'dark' | 'light';
  bgImage?: string;
  bgVariant?: 'aura' | 'matrix' | 'clinic';
  accentClass: string;
  ctaStyle: 'amber' | 'white' | 'gold' | 'orange' | 'silver' | 'glass' | 'emerald' | 'dark';
}

// ============================================================================
// DATA (PORTUGUÊS / BRASIL)
// ============================================================================

const MARQUEE_DEMOS: DemoItem[] = [
  // Row 1
  {
    id: 'brava-burger',
    brand: 'Brava Burger',
    navItems: ['Cardápio', 'Combos', 'Unidades'],
    navCta: 'Pedir',
    eyebrow: 'SMASH NA BRASA • 180G',
    headline: 'O verdadeiro smash artesanal.',
    subtitle:
      'Blend bovino selecionado, cheddar inglês derretido e pão brioche selado na manteiga.',
    cta: 'Ver Cardápio',
    layout: 'left',
    theme: 'dark',
    bgImage: './assets/demos/burger-1.jpg',
    accentClass: 'text-amber-400',
    ctaStyle: 'amber',
  },
  {
    id: 'veloce-motors',
    brand: 'VELOCE',
    navItems: ['Estoque', 'Financiamento', 'Venda'],
    navCta: 'WhatsApp',
    eyebrow: 'SEMINOVOS COM PROCEDÊNCIA',
    headline: 'Seminovos com laudo e garantia.',
    subtitle:
      'Veículos periciados em 120 itens, aprovação imediata e entrega para todo o Brasil.',
    cta: 'Ver Estoque',
    layout: 'left',
    theme: 'dark',
    bgImage: './assets/demos/car-1.jpg',
    accentClass: 'text-sky-300',
    ctaStyle: 'white',
  },
  {
    id: 'horizonte-imoveis',
    brand: 'HORIZONTE',
    navItems: ['Imóveis', 'Bairros', 'Lançamentos'],
    navCta: 'Agendar',
    eyebrow: 'IMOBILIÁRIA ALTO PADRÃO',
    headline: 'Seu novo endereço começa aqui.',
    subtitle:
      'Casas exclusivas e coberturas com arquitetura contemporânea e vista privilegiada.',
    cta: 'Agendar Visita',
    layout: 'left',
    theme: 'dark',
    bgImage: './assets/demos/imob-1.jpg',
    accentClass: 'text-amber-300',
    ctaStyle: 'gold',
  },
  {
    id: 'nucleo-tech',
    brand: 'Núcleo IA',
    navItems: ['Recursos', 'Planos', 'Cases'],
    navCta: 'Entrar',
    eyebrow: 'TECNOLOGIA & PERFORMANCE',
    headline: 'Crie Mais Rápido. Venda Melhor.',
    subtitle:
      'Experiências digitais e automações inteligentes em tempo real para escalar resultados.',
    cta: 'Agendar Demo',
    layout: 'left',
    theme: 'dark',
    bgImage: './assets/demos/tech-1.jpg',
    accentClass: 'text-cyan-300',
    ctaStyle: 'white',
  },
  {
    id: 'aura-patrimonio',
    brand: 'AURA CAPITAL',
    navItems: ['Estratégias', 'Sobre', 'Contato'],
    navCta: 'Simular',
    eyebrow: 'GESTÃO PATRIMONIAL',
    headline: 'Construa Patrimônio Para Gerações',
    subtitle:
      'Estratégias personalizadas de investimentos e proteção financeira para o seu futuro.',
    cta: 'Falar com Assessor',
    layout: 'center',
    theme: 'dark',
    bgVariant: 'aura',
    accentClass: 'text-fuchsia-300',
    ctaStyle: 'white',
  },

  // Row 2
  {
    id: 'fogo-pao',
    brand: 'FOGO & PÃO',
    navItems: ['Destaques', 'Porções', 'Cupons'],
    navCta: 'Peça Já',
    eyebrow: 'DELIVERY EM 30 MINUTOS',
    headline: 'Sabor de brasa na sua porta.',
    subtitle:
      'Combos exclusivos com batata rústica temperada, maionese defumada e bacon crocante.',
    cta: 'Montar Combo',
    layout: 'left',
    theme: 'dark',
    bgImage: './assets/demos/burger-2.jpg',
    accentClass: 'text-orange-400',
    ctaStyle: 'orange',
  },
  {
    id: 'apex-seminovos',
    brand: 'APEX MOTORS',
    navItems: ['Showroom', 'Troca', 'Blindados'],
    navCta: 'Simular',
    eyebrow: 'BAIXA QUILOMETRAGEM',
    headline: 'Performance e confiança real.',
    subtitle:
      'Seminovos selecionados com histórico completo e avaliação justa no seu usado.',
    cta: 'Simular Parcela',
    layout: 'left',
    theme: 'dark',
    bgImage: './assets/demos/car-2.jpg',
    accentClass: 'text-slate-300',
    ctaStyle: 'silver',
  },
  {
    id: 'vertice-imob',
    brand: 'VÉRTICE',
    navItems: ['Empreendimentos', 'Plantas', 'Obras'],
    navCta: 'Contato',
    headline: 'Morar bem com visão de futuro.',
    subtitle:
      'Apartamentos de 2 e 3 suítes com lazer completo em frente ao parque.',
    cta: 'Receber Tabela',
    layout: 'bottom-left',
    theme: 'dark',
    bgImage: './assets/demos/imob-2.jpg',
    accentClass: 'text-amber-200',
    ctaStyle: 'glass',
  },
  {
    id: 'codigo-futuro',
    brand: 'DEV BRASIL',
    navItems: ['Formações', 'Projetos', 'Alunos'],
    navCta: 'Entrar',
    eyebrow: 'ENSINO DE TECNOLOGIA',
    headline: 'IMPULSIONE SUA CARREIRA TECH.',
    subtitle:
      'Domine desenvolvimento web, interfaces modernas e projetos reais com mentoria prática.',
    cta: 'Ver Trilhas',
    layout: 'left',
    theme: 'dark',
    bgVariant: 'matrix',
    accentClass: 'text-emerald-400',
    ctaStyle: 'emerald',
  },
  {
    id: 'clinica-essencia',
    brand: 'ESSÊNCIA',
    navItems: ['Tratamentos', 'Equipe', 'Unidades'],
    navCta: 'Agendar',
    headline: 'Mais Precisão. Mais Confiança.',
    subtitle:
      'Odontologia estética e harmonização com planejamento digital 3D personalizado.',
    cta: 'Agendar Avaliação',
    layout: 'center',
    theme: 'light',
    bgVariant: 'clinic',
    accentClass: 'text-emerald-700',
    ctaStyle: 'dark',
  },
];

const SERVICES_DATA: ServiceItem[] = [
  {
    number: '01',
    title: 'Landing pages',
    description:
      'Páginas estratégicas e persuasivas, criadas para apresentar sua oferta com clareza e transformar acessos em oportunidades reais',
  },
  {
    number: '02',
    title: 'Sites institucionais',
    description:
      'Sites profissionais que fortalecem sua marca, geram confiança e apresentam sua empresa de forma clara moderna e estratégica',
  },
  {
    number: '03',
    title: 'Lojas virtuais',
    description:
      'E-commerces rápidos e intuitivos, desenvolvidos para facilitar a compra e oferecer uma experiência que gera mais vendas',
  },
  {
    number: '04',
    title: 'Design responsivo',
    description:
      'Layouts exclusivos que funcionam perfeitamente no celular, tablet e computador, sem perder qualidade ou desempenho',
  },
  {
    number: '05',
    title: 'Otimização seo',
    description:
      'Sites rápidos, organizados e preparados para melhorar sua presença no Google e alcançar um número maior de clientes',
  },
];

const PROJECTS_DATA: ProjectItem[] = [
  {
    number: '01',
    title: 'Yonny Pedroso',
    category: 'Cliente',
    description:
      'Landing page de alta conversão desenvolvida para o lançamento do curso "Do Zero às Eleições", com identidade visual marcante e estrutura focada em matrículas.',
    year: '2024',
    deliverables: ['Landing Page', 'Design Estratégico', 'Alta Conversão'],
    col1Img1: './landing%20page%20(2).png',
    col1Img2: './landing%20page%20(1).png',
    col2Img: './Landing%20page.png',
    liveUrl: 'https://infoprodutodigital.herospark.co/p/dozeroaseleicoes',
  },
  {
    number: '02',
    title: 'Veloce Motors',
    category: 'Projeto Conceito',
    description:
      'Vitrine digital desenvolvida para loja de carros seminovos premium, com catálogo interativo, destaque para laudo cautelar e foco em atendimentos via WhatsApp.',
    year: '2025',
    deliverables: ['Landing Page', 'Catálogo Digital', 'Design Responsivo'],
    col1Img1: './assets/demos/car-2.jpg',
    col1Img2: './assets/demos/tech-1.jpg',
    col2Img: './assets/demos/car-1.jpg',
    col1Mockup1: 'veloce-estoque',
    col1Mockup2: 'veloce-simulador',
    col2Mockup: 'veloce-hero',
  },
  {
    number: '03',
    title: 'Horizonte Imóveis',
    category: 'Projeto Conceito',
    description:
      'Plataforma institucional e apresentação de empreendimentos de alto padrão com arquitetura responsiva, navegação fluida e otimização para SEO local.',
    year: '2026',
    deliverables: ['Site Institucional', 'Otimização SEO', 'Experiência Interativa'],
    col1Img1: './assets/demos/imob-detail.jpg',
    col1Img2: './assets/demos/imob-2.jpg',
    col2Img: './assets/demos/imob-1.jpg',
    col1Mockup1: 'horizonte-vitrine',
    col1Mockup2: 'horizonte-tour',
    col2Mockup: 'horizonte-hero',
  },
];

// ============================================================================
// REUSABLE COMPONENTS
// ============================================================================

/**
 * FadeIn: Framer Motion scroll-triggered entrance wrapper using motion.create()
 */
interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}

const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  className = '',
  as = 'div',
}) => {
  const MotionComponent = React.useMemo(
    () => motion.create(as as any),
    [as]
  );

  return (
    <MotionComponent
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      className={className}
    >
      {children}
    </MotionComponent>
  );
};

/**
 * Magnet: Mouse-following magnetic hover effect
 */
interface MagnetProps {
  children: React.ReactNode;
  padding?: number;
  strength?: number;
  activeTransition?: string;
  inactiveTransition?: string;
  className?: string;
}

const Magnet: React.FC<MagnetProps> = ({
  children,
  padding = 150,
  strength = 3,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.6s ease-in-out',
  className = '',
}) => {
  const magnetRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isActive, setIsActive] = useState<boolean>(false);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!magnetRef.current) return;

      const rect = magnetRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const distX = Math.abs(e.clientX - centerX);
      const distY = Math.abs(e.clientY - centerY);

      if (
        distX < rect.width / 2 + padding &&
        distY < rect.height / 2 + padding
      ) {
        setIsActive(true);
        const offsetX = (e.clientX - centerX) / strength;
        const offsetY = (e.clientY - centerY) / strength;
        setPosition({ x: offsetX, y: offsetY });
      } else {
        setIsActive(false);
        setPosition({ x: 0, y: 0 });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [padding, strength]);

  return (
    <div
      ref={magnetRef}
      className={className}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        transition: isActive ? activeTransition : inactiveTransition,
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
};

const WHATSAPP_URL =
  'https://wa.me/5595981226639?text=' +
  encodeURIComponent('Olá! Gostaria de mais informações.');

/**
 * ContactButton: Signature gradient pill button with inner outline
 */
interface ContactButtonProps {
  onClick?: () => void;
  className?: string;
}

const ContactButton: React.FC<ContactButtonProps> = ({
  onClick,
  className = '',
}) => {
  return (
    <motion.a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      className={`inline-flex items-center justify-center text-center min-[380px]:whitespace-nowrap shrink-0 no-underline rounded-full text-white font-semibold uppercase tracking-wider sm:tracking-widest px-5 py-3.5 sm:px-10 sm:py-3.5 md:px-12 md:py-4 text-[13.5px] sm:text-sm md:text-base leading-none cursor-pointer select-none transition-shadow duration-300 hover:shadow-[0_0_28px_rgba(182,0,168,0.5)] ${className}`}
      style={{
        background:
          'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
        boxShadow:
          '0px 4px 4px rgba(181, 1, 167, 0.25), 4px 4px 12px #7721B1 inset',
        outline: '2px solid white',
        outlineOffset: '-3px',
      }}
    >
      Entrar em Contato
    </motion.a>
  );
};

/**
 * LiveProjectButton: Ghost/outline pill button
 */
interface LiveProjectButtonProps {
  href?: string;
  onClick?: () => void;
  className?: string;
}

const LiveProjectButton: React.FC<LiveProjectButtonProps> = ({
  href,
  onClick,
  className = '',
}) => {
  const sharedClassName = `rounded-full border-2 border-[#D7E2EA] text-[#D7E2EA] font-medium uppercase tracking-widest px-6 py-2.5 sm:px-10 sm:py-3.5 text-xs sm:text-base hover:bg-[#D7E2EA]/10 transition-colors duration-200 cursor-pointer inline-flex items-center gap-2 no-underline ${className}`;

  if (href) {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className={sharedClassName}
      >
        <span>Ver Projeto</span>
        <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
      </motion.a>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={sharedClassName}
    >
      <span>Ver Projeto</span>
      <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
    </motion.button>
  );
};

/**
 * CharacterSpan: Individual animated character inside AnimatedText
 */
interface CharacterSpanProps {
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
}

const CharacterSpan: React.FC<CharacterSpanProps> = ({
  char,
  progress,
  range,
}) => {
  const opacity = useTransform(progress, range, [0.2, 1]);

  return (
    <span className="relative inline-block">
      <span className="opacity-20 select-none">{char}</span>
      <motion.span
        style={{ opacity }}
        className="absolute inset-0 left-0 top-0"
      >
        {char}
      </motion.span>
    </span>
  );
};

/**
 * AnimatedText: Character-by-character scroll-driven opacity reveal with justified text
 */
interface AnimatedTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  className = '',
  style,
}) => {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.2'],
  });

  const words = text.split(' ');
  const totalChars = text.length;
  let charCursor = 0;

  return (
    <p ref={containerRef} className={className} style={style}>
      {words.map((word, wordIdx) => {
        const wordStart = charCursor;
        charCursor += word.length + 1; // +1 for space

        return (
          <React.Fragment key={wordIdx}>
            <span className="inline-block whitespace-nowrap">
              {word.split('').map((char, charIdx) => {
                const globalIndex = wordStart + charIdx;
                const start = globalIndex / totalChars;
                const end = Math.min(1, (globalIndex + 1) / totalChars);

                return (
                  <CharacterSpan
                    key={charIdx}
                    char={char}
                    progress={scrollYProgress}
                    range={[start, end]}
                  />
                );
              })}
            </span>
            {wordIdx < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </p>
  );
};

// ============================================================================
// MAIN PAGE SECTIONS
// ============================================================================

/**
 * 1. HERO SECTION
 */
interface HeroSectionProps {
  onOpenContact: () => void;
  onNavigate: (sectionId: string) => void;
}

/**
 * Aurora: React Bits WebGL shader background (OGL)
 */
const AURORA_VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const AURORA_FRAG = `#version 300 es
precision highp float;

uniform float uTime;
uniform float uAmplitude;
uniform vec3 uColorStops[3];
uniform vec2 uResolution;
uniform float uBlend;

out vec4 fragColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);

  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0)
  );

  vec3 m = max(
    0.5 - vec3(
      dot(x0, x0),
      dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)
    ),
    0.0
  );
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

struct ColorStop {
  vec3 color;
  float position;
};

#define COLOR_RAMP(colors, factor, finalColor) {              \\
  int index = 0;                                            \\
  for (int i = 0; i < 2; i++) {                               \\
     ColorStop currentColor = colors[i];                    \\
     bool isInBetween = currentColor.position <= factor;    \\
     index = int(mix(float(index), float(i), float(isInBetween))); \\
  }                                                         \\
  ColorStop currentColor = colors[index];                   \\
  ColorStop nextColor = colors[index + 1];                  \\
  float range = nextColor.position - currentColor.position; \\
  float lerpFactor = (factor - currentColor.position) / range; \\
  finalColor = mix(currentColor.color, nextColor.color, lerpFactor); \\
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;

  ColorStop colors[3];
  colors[0] = ColorStop(uColorStops[0], 0.0);
  colors[1] = ColorStop(uColorStops[1], 0.5);
  colors[2] = ColorStop(uColorStops[2], 1.0);

  vec3 rampColor;
  COLOR_RAMP(colors, uv.x, rampColor);

  float height = snoise(vec2(uv.x * 2.0 + uTime * 0.1, uTime * 0.25)) * 0.5 * uAmplitude;
  height = exp(height);
  height = (uv.y * 2.0 - height + 0.2);
  float intensity = 0.6 * height;

  float midPoint = 0.20;
  float auroraAlpha = smoothstep(midPoint - uBlend * 0.5, midPoint + uBlend * 0.5, intensity);

  vec3 auroraColor = intensity * rampColor;

  fragColor = vec4(auroraColor * auroraAlpha, auroraAlpha);
}
`;

interface AuroraProps {
  colorStops?: [string, string, string];
  amplitude?: number;
  blend?: number;
  speed?: number;
  time?: number;
}

const Aurora: React.FC<AuroraProps> = (props) => {
  const {
    colorStops = ['#5227FF', '#7cff67', '#5227FF'],
    amplitude = 1.0,
    blend = 0.5,
  } = props;
  const propsRef = useRef(props);
  propsRef.current = props;

  const ctnDom = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctn = ctnDom.current;
    if (!ctn) return;

    let renderer: any;
    let gl: any;
    let animateId = 0;

    try {
      renderer = new Renderer({
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
      });
      gl = renderer.gl;
      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.canvas.style.backgroundColor = 'transparent';
      gl.canvas.style.width = '100%';
      gl.canvas.style.height = '100%';

      let program: any;
      let isVisible = true;

      const resize = () => {
        if (!ctn) return;
        const width = ctn.offsetWidth;
        const height = ctn.offsetHeight;
        renderer.setSize(width, height);
        if (program) {
          program.uniforms.uResolution.value = [width, height];
        }
      };

      window.addEventListener('resize', resize);

      const geometry = new Triangle(gl);
      if (geometry.attributes.uv) {
        delete geometry.attributes.uv;
      }

      const colorStopsArray = colorStops.map((hex) => {
        const c = new Color(hex);
        return [c.r, c.g, c.b];
      });

      program = new Program(gl, {
        vertex: AURORA_VERT,
        fragment: AURORA_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uAmplitude: { value: amplitude },
          uColorStops: { value: colorStopsArray },
          uResolution: { value: [ctn.offsetWidth, ctn.offsetHeight] },
          uBlend: { value: blend },
        },
      });

      const mesh = new Mesh(gl, { geometry, program });
      ctn.appendChild(gl.canvas);

      const update = (t: number) => {
        if (!isVisible) {
          animateId = 0;
          return;
        }
        animateId = requestAnimationFrame(update);
        const { time = t * 0.01, speed = 1.0 } = propsRef.current;
        program.uniforms.uTime.value = time * speed * 0.1;
        program.uniforms.uAmplitude.value = propsRef.current.amplitude ?? 1.0;
        program.uniforms.uBlend.value = propsRef.current.blend ?? blend;
        renderer.render({ scene: mesh });
      };

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisible = Boolean(entry?.isIntersecting);
          if (isVisible && animateId === 0) {
            animateId = requestAnimationFrame(update);
          } else if (!isVisible && animateId !== 0) {
            cancelAnimationFrame(animateId);
            animateId = 0;
          }
        },
        { threshold: 0 }
      );
      observer.observe(ctn);

      animateId = requestAnimationFrame(update);
      resize();

      return () => {
        observer.disconnect();
        if (animateId !== 0) cancelAnimationFrame(animateId);
        window.removeEventListener('resize', resize);
        if (ctn && gl.canvas.parentNode === ctn) {
          ctn.removeChild(gl.canvas);
        }
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      };
    } catch {
      return undefined;
    }
  }, [amplitude, blend, colorStops]);

  return <div ref={ctnDom} className="aurora-container" />;
};

const HERO_AURORA_STOPS: [string, string, string] = [
  '#3A29FF',
  '#FF94B4',
  '#FF3232',
];

const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenContact,
  onNavigate,
}) => {
  return (
    <section
      className="h-screen w-full flex flex-col justify-between relative bg-[#0C0C0C] select-none"
      style={{ overflowX: 'clip' }}
    >
      {/* Aurora WebGL Background (React Bits) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <Aurora
          colorStops={HERO_AURORA_STOPS}
          blend={0.5}
          amplitude={1.0}
          speed={0.5}
        />
      </div>

      {/* Top Navbar & Hero Heading */}
      <header className="relative">
        <FadeIn delay={0} y={-20} className="relative z-40">
          <nav
            aria-label="Navegação principal"
            className="flex items-center justify-between px-6 md:px-10 pt-6 md:pt-8"
          >
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] hover:opacity-70 transition-opacity duration-200 cursor-pointer"
            >
              Sobre
            </button>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] hover:opacity-70 transition-opacity duration-200 cursor-pointer"
            >
              Serviços
            </button>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] hover:opacity-70 transition-opacity duration-200 cursor-pointer"
            >
              Projetos
            </button>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] hover:opacity-70 transition-opacity duration-200 cursor-pointer no-underline"
            >
              Contato
            </a>
          </nav>
        </FadeIn>

        {/* Massive Hero Heading */}
        <div className="relative z-10 overflow-hidden px-2 sm:px-4">
          <FadeIn delay={0.15} y={40}>
            <h1 className="hero-heading font-black uppercase tracking-tight leading-none whitespace-nowrap w-full text-center text-[13.8vw] sm:text-[12.8vw] lg:text-[13.2vw] mt-6 sm:mt-4 md:-mt-2">
              Eu crio sites
            </h1>
          </FadeIn>
        </div>
      </header>

      {/* Center Magnetic Portrait */}
      <div className="absolute left-1/2 -translate-x-1/2 z-20 sm:z-30 top-[52%] -translate-y-1/2 sm:top-auto sm:translate-y-0 sm:bottom-0 pointer-events-auto">
        <FadeIn delay={0.6} y={30}>
          <Magnet
            padding={150}
            strength={3}
            activeTransition="transform 0.3s ease-out"
            inactiveTransition="transform 0.6s ease-in-out"
          >
            <img
              src="./bruna.png"
              alt="Retrato 3D de Bruna"
              className="h-[46vh] min-h-[260px] max-h-[430px] sm:h-[60vh] md:h-[65vh] lg:h-[68vh] xl:h-[70vh] sm:max-h-none w-auto max-w-[88vw] sm:max-w-[90vw] object-contain pointer-events-none select-none drop-shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
            />
          </Magnet>
        </FadeIn>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-40 flex justify-between items-end gap-3 sm:gap-4 px-5 md:px-10 pb-7 sm:pb-8 md:pb-10">
        <FadeIn delay={0.35} y={20}>
          <p
            className="text-[#D7E2EA] font-light uppercase tracking-wide leading-snug max-w-[148px] sm:max-w-[260px] md:max-w-[330px]"
            style={{ fontSize: 'clamp(0.72rem, 1.4vw, 1.5rem)' }}
          >
            Crio sites modernos e estratégicos para transformar visitas em
            clientes
          </p>
        </FadeIn>

        <FadeIn delay={0.5} y={20}>
          <ContactButton />
        </FadeIn>
      </div>
    </section>
  );
};

/**
 * 2. MARQUEE SECTION
 */
const CTA_STYLE_MAP: Record<DemoItem['ctaStyle'], string> = {
  amber: 'bg-amber-400 text-neutral-950 font-semibold',
  white: 'bg-white text-neutral-950 font-semibold',
  gold: 'bg-[#E5C99B] text-neutral-950 font-semibold',
  orange: 'bg-orange-500 text-white font-semibold',
  silver: 'bg-[#D7E2EA] text-neutral-950 font-semibold',
  glass: 'bg-white/20 text-white border border-white/25 font-medium',
  emerald: 'bg-emerald-400 text-neutral-950 font-semibold',
  dark: 'bg-slate-900 text-white font-semibold',
};

const DemoMockupCard: React.FC<{ demo: DemoItem }> = React.memo(({ demo }) => {
  const isLight = demo.theme === 'light';
  const textPrimary = isLight ? 'text-slate-900' : 'text-white';
  const textSecondary = isLight ? 'text-slate-600' : 'text-white/75';
  const navText = isLight ? 'text-slate-600' : 'text-white/70';

  return (
    <div
      className={`w-[280px] h-[180px] sm:w-[360px] sm:h-[230px] md:w-[420px] md:h-[270px] shrink-0 rounded-2xl overflow-hidden border border-white/10 hover:border-white/25 transition-colors duration-200 relative select-none ${
        isLight ? 'bg-[#F8FAFC]' : 'bg-[#0B0C10]'
      }`}
      style={{ containerType: 'inline-size', contain: 'layout style paint' }}
      role="img"
      aria-label={`${demo.brand} — ${demo.headline}`}
    >
      {/* Background visual */}
      {demo.bgImage && (
        <>
          <img
            src={demo.bgImage}
            alt={demo.brand}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {demo.layout === 'bottom-left' ? (
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/85" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/15" />
          )}
        </>
      )}

      {demo.bgVariant === 'aura' && (
        <div className="absolute inset-0 overflow-hidden bg-[#06060A]">
          <div
            className="absolute left-1/2 -translate-x-1/2 -bottom-[42cqw] w-[130cqw] h-[72cqw] rounded-[50%]"
            style={{
              background:
                'radial-gradient(ellipse at 50% 25%, rgba(217,70,239,0.58) 0%, rgba(124,58,237,0.28) 38%, rgba(6,6,10,0.96) 72%)',
              boxShadow: '0 -1cqw 8cqw rgba(217,70,239,0.45)',
            }}
          />
        </div>
      )}

      {demo.bgVariant === 'matrix' && (
        <div className="absolute inset-0 overflow-hidden bg-[#050907]">
          <div
            className="absolute inset-0 opacity-75"
            style={{
              background:
                'radial-gradient(circle at 78% 35%, rgba(16,185,129,0.34), transparent 55%)',
            }}
          />
          <div
            className="absolute right-[4cqw] top-[12cqw] w-[42cqw] h-[48cqw] opacity-45"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(16,185,129,0.5) 0 1px, transparent 1px 2.4cqw), repeating-linear-gradient(0deg, rgba(16,185,129,0.25) 0 1px, transparent 1px 2.4cqw)',
              maskImage: 'radial-gradient(circle at 60% 45%, black 20%, transparent 75%)',
              WebkitMaskImage:
                'radial-gradient(circle at 60% 45%, black 20%, transparent 75%)',
            }}
          />
        </div>
      )}

      {demo.bgVariant === 'clinic' && (
        <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F4F7F5] to-[#E6EFE9]">
          <div
            className="absolute -left-[10cqw] -bottom-[18cqw] w-[75cqw] h-[36cqw] rounded-[50%]"
            style={{
              background:
                'radial-gradient(circle at 40% 35%, #5E8B5A 0%, #2F5233 70%, #1B331E 100%)',
            }}
          />
          <div
            className="absolute left-[32cqw] -bottom-[22cqw] w-[85cqw] h-[38cqw] rounded-[50%]"
            style={{
              background:
                'radial-gradient(circle at 50% 30%, #74A16D 0%, #3A633E 68%, #213D24 100%)',
            }}
          />
        </div>
      )}

      {/* Mini Website UI Overlay */}
      <div
        className="relative z-10 w-full h-full flex flex-col justify-between"
        style={{ padding: '4.2cqw 5cqw' }}
      >
        {/* Top mini navbar */}
        <div className="flex items-center justify-between">
          <span
            className={`font-bold tracking-tight ${textPrimary}`}
            style={{ fontSize: '2.7cqw' }}
          >
            {demo.brand}
          </span>
          <div className="flex items-center" style={{ gap: '2.6cqw' }}>
            {demo.navItems.map((item) => (
              <span
                key={item}
                className={navText}
                style={{ fontSize: '2cqw' }}
              >
                {item}
              </span>
            ))}
          </div>
          <span
            className={`rounded-full font-medium ${
              isLight
                ? 'bg-slate-900 text-white'
                : 'bg-white/15 text-white border border-white/20'
            }`}
            style={{ fontSize: '1.9cqw', padding: '0.7cqw 2cqw' }}
          >
            {demo.navCta}
          </span>
        </div>

        {/* Hero body */}
        {demo.layout === 'center' && (
          <div className="flex flex-col items-center text-center my-auto px-[4cqw]">
            {demo.eyebrow && (
              <span
                className={`uppercase tracking-[0.16em] font-semibold ${demo.accentClass}`}
                style={{ fontSize: '1.8cqw', marginBottom: '1.2cqw' }}
              >
                {demo.eyebrow}
              </span>
            )}
            <h3
              className={`font-bold tracking-tight ${textPrimary}`}
              style={{
                fontSize: '5.3cqw',
                lineHeight: 1.08,
                maxWidth: '72cqw',
              }}
            >
              {demo.headline}
            </h3>
            <p
              className={textSecondary}
              style={{
                fontSize: '2.25cqw',
                lineHeight: 1.35,
                maxWidth: '64cqw',
                marginTop: '1.4cqw',
              }}
            >
              {demo.subtitle}
            </p>
            <span
              className={`inline-block rounded-full ${CTA_STYLE_MAP[demo.ctaStyle]}`}
              style={{
                fontSize: '2.1cqw',
                padding: '1.3cqw 3.2cqw',
                marginTop: '2.4cqw',
              }}
            >
              {demo.cta}
            </span>
          </div>
        )}

        {demo.layout === 'left' && (
          <div
            className="my-auto flex flex-col items-start text-left"
            style={{ maxWidth: '58cqw' }}
          >
            {demo.eyebrow && (
              <span
                className={`uppercase tracking-[0.15em] font-semibold ${demo.accentClass}`}
                style={{ fontSize: '1.8cqw', marginBottom: '1.2cqw' }}
              >
                {demo.eyebrow}
              </span>
            )}
            <h3
              className={`font-bold tracking-tight ${textPrimary}`}
              style={{ fontSize: '5.4cqw', lineHeight: 1.06 }}
            >
              {demo.headline}
            </h3>
            <p
              className={textSecondary}
              style={{
                fontSize: '2.25cqw',
                lineHeight: 1.35,
                marginTop: '1.4cqw',
              }}
            >
              {demo.subtitle}
            </p>
            <span
              className={`inline-block rounded-full ${CTA_STYLE_MAP[demo.ctaStyle]}`}
              style={{
                fontSize: '2.1cqw',
                padding: '1.3cqw 3.2cqw',
                marginTop: '2.4cqw',
              }}
            >
              {demo.cta}
            </span>
          </div>
        )}

        {demo.layout === 'bottom-left' && (
          <div className="mt-auto flex items-end justify-between gap-[3cqw]">
            <div className="flex flex-col items-start text-left" style={{ maxWidth: '62cqw' }}>
              <h3
                className={`font-bold tracking-tight ${textPrimary}`}
                style={{ fontSize: '5cqw', lineHeight: 1.08 }}
              >
                {demo.headline}
              </h3>
              <p
                className={textSecondary}
                style={{
                  fontSize: '2.2cqw',
                  lineHeight: 1.32,
                  marginTop: '1cqw',
                }}
              >
                {demo.subtitle}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full ${CTA_STYLE_MAP[demo.ctaStyle]}`}
              style={{ fontSize: '2.1cqw', padding: '1.3cqw 3cqw' }}
            >
              {demo.cta}
            </span>
          </div>
        )}

        {/* Bottom spacer only for center/left layouts so hero sits visually balanced */}
        {demo.layout !== 'bottom-left' && <div style={{ height: '1cqw' }} />}
      </div>
    </div>
  );
});

const MarqueeSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const row1Ref = useRef<HTMLDivElement | null>(null);
  const row2Ref = useRef<HTMLDivElement | null>(null);

  const [useCompositorMarquee, setUseCompositorMarquee] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 767px), (hover: none), (pointer: coarse)').matches;
  });

  const row1Base = MARQUEE_DEMOS.slice(0, 5);
  const row2Base = MARQUEE_DEMOS.slice(5, 10);

  const row1Repeated = [...row1Base, ...row1Base, ...row1Base, ...row1Base];
  const row2Repeated = [...row2Base, ...row2Base, ...row2Base, ...row2Base];

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px), (hover: none), (pointer: coarse)');
    const handleChange = () => setUseCompositorMarquee(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (useCompositorMarquee) {
      if (row1Ref.current) row1Ref.current.style.transform = '';
      if (row2Ref.current) row2Ref.current.style.transform = '';
      return;
    }

    let rafId: number | null = null;
    let sectionTop = 0;
    let viewportHeight = window.innerHeight;
    let quarterWidth = 0;
    let targetOffset = 0;
    let currentOffset = 0;
    let initialized = false;

    const measure = () => {
      if (!sectionRef.current || !row1Ref.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      sectionTop = rect.top + window.scrollY;
      viewportHeight = window.innerHeight;
      quarterWidth = row1Ref.current.scrollWidth / 4;
    };

    const applyTransform = (offset: number) => {
      if (!row1Ref.current || !row2Ref.current || quarterWidth <= 0) return;
      const wrapped = ((offset % quarterWidth) + quarterWidth) % quarterWidth;
      const x1 = -quarterWidth * 2 + wrapped;
      const x2 = -quarterWidth - wrapped;
      row1Ref.current.style.transform = `translate3d(${x1.toFixed(2)}px, 0, 0)`;
      row2Ref.current.style.transform = `translate3d(${x2.toFixed(2)}px, 0, 0)`;
    };

    const tick = () => {
      rafId = null;
      const diff = targetOffset - currentOffset;
      if (Math.abs(diff) < 0.05) {
        currentOffset = targetOffset;
        applyTransform(currentOffset);
        return;
      }
      currentOffset += diff * 0.16;
      applyTransform(currentOffset);
      rafId = window.requestAnimationFrame(tick);
    };

    const updateTarget = () => {
      const progress = window.scrollY + viewportHeight - sectionTop;
      targetOffset = progress * 0.3;
      if (!initialized) {
        initialized = true;
        currentOffset = targetOffset;
        applyTransform(currentOffset);
        return;
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      measure();
      updateTarget();
    };

    measure();
    updateTarget();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measure();
            updateTarget();
          })
        : null;
    if (ro && sectionRef.current && row1Ref.current) {
      ro.observe(sectionRef.current);
      ro.observe(row1Ref.current);
    }

    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', handleResize);
    };
  }, [useCompositorMarquee]);

  return (
    <section
      ref={sectionRef}
      aria-label="Galeria de projetos em movimento"
      className="w-full bg-[#0C0C0C] pt-24 sm:pt-32 md:pt-40 pb-10 overflow-hidden"
    >
      <div className="flex flex-col gap-3">
        {/* Row 1: Moves RIGHT */}
        <div
          ref={row1Ref}
          className={`flex items-center gap-3 pr-3 w-max ${
            useCompositorMarquee ? 'marquee-auto-right' : ''
          }`}
          style={{
            willChange: 'transform',
            backfaceVisibility: 'hidden',
          }}
        >
          {row1Repeated.map((demo, idx) => (
            <DemoMockupCard key={`r1-${demo.id}-${idx}`} demo={demo} />
          ))}
        </div>

        {/* Row 2: Moves LEFT */}
        <div
          ref={row2Ref}
          className={`flex items-center gap-3 pr-3 w-max ${
            useCompositorMarquee ? 'marquee-auto-left' : ''
          }`}
          style={{
            willChange: 'transform',
            backfaceVisibility: 'hidden',
          }}
        >
          {row2Repeated.map((demo, idx) => (
            <DemoMockupCard key={`r2-${demo.id}-${idx}`} demo={demo} />
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * 3. ABOUT SECTION
 */
interface AboutSectionProps {
  onOpenContact: () => void;
}

const ABOUT_HIGHLIGHTS = [
  {
    value: '+10 anos',
    label: 'Audiovisual & Mobile',
    detail: 'Narrativa, enquadramento e direção visual aplicados ao digital.',
  },
  {
    value: '100%',
    label: 'Sob Medida',
    detail: 'Projetos exclusivos pensados para posicionar sua marca com autoridade.',
  },
  {
    value: '3D & Web',
    label: 'Foco em Conversão',
    detail: 'Sites rápidos, responsivos e estratégicos para gerar oportunidades reais.',
  },
];

const ABOUT_TAGS = [
  'Storytelling Visual',
  'Landing Pages Estratégicas',
  'Identidade 3D & Motion',
  'Experiência Mobile First',
  'Direção Criativa',
];

const AboutSection: React.FC<AboutSectionProps> = () => {
  const aboutText =
    'Sou filmmaker mobile há quase 10 anos, com experiência em diversos segmentos do audiovisual e desenvolvendo um olhar versátil para a narrativa, a estética e a linguagem visual. Hoje uno essa bagagem cinematográfica à criação de sites estratégicos, landing pages e experiências digitais pensadas para posicionar marcas e transformar atenção em resultados reais. Vamos construir algo incrível juntos!';

  return (
    <section
      id="about"
      className="min-h-screen w-full relative bg-[#0C0C0C] flex flex-col items-center justify-center px-5 sm:px-8 md:px-10 py-24 sm:py-32"
      style={{ overflowX: 'clip' }}
    >
      {/* Top-Left 3D Moon */}
      <FadeIn
        delay={0.1}
        x={-80}
        y={0}
        duration={0.9}
        className="pointer-events-none select-none absolute top-[4%] left-[1%] sm:left-[2%] md:left-[4%] z-0 opacity-75 sm:opacity-100"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/moon_icon.11395d36.png"
          alt="Elemento 3D Lua"
          className="w-[100px] sm:w-[160px] md:w-[210px] h-auto object-contain"
        />
      </FadeIn>

      {/* Bottom-Left 3D Object */}
      <FadeIn
        delay={0.25}
        x={-80}
        y={0}
        duration={0.9}
        className="pointer-events-none select-none absolute bottom-[5%] sm:bottom-[8%] left-[3%] sm:left-[6%] md:left-[10%] z-0 opacity-75 sm:opacity-100"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/p59_1.4659672e.png"
          alt="Objeto 3D Abstrato"
          className="w-[90px] sm:w-[140px] md:w-[180px] h-auto object-contain"
        />
      </FadeIn>

      {/* Top-Right 3D Lego */}
      <FadeIn
        delay={0.15}
        x={80}
        y={0}
        duration={0.9}
        className="pointer-events-none select-none absolute top-[4%] right-[1%] sm:right-[2%] md:right-[4%] z-0 opacity-75 sm:opacity-100"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/lego_icon-1.703bb594.png"
          alt="Bloco 3D Criativo"
          className="w-[100px] sm:w-[160px] md:w-[210px] h-auto object-contain"
        />
      </FadeIn>

      {/* Bottom-Right 3D Group */}
      <FadeIn
        delay={0.3}
        x={80}
        y={0}
        duration={0.9}
        className="pointer-events-none select-none absolute bottom-[5%] sm:bottom-[8%] right-[3%] sm:right-[6%] md:right-[10%] z-0 opacity-75 sm:opacity-100"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/Group_134-1.2e04f3ce.png"
          alt="Composição 3D"
          className="w-[110px] sm:w-[170px] md:w-[220px] h-auto object-contain"
        />
      </FadeIn>

      {/* Center Content */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-4xl mx-auto">
        <div className="flex flex-col items-center gap-10 sm:gap-12 md:gap-14">
          <FadeIn delay={0} y={40}>
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight text-center"
              style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
            >
              Sobre mim
            </h2>
          </FadeIn>

          <AnimatedText
            text={aboutText}
            className="text-[#D7E2EA] font-medium text-justify leading-relaxed max-w-[660px] px-2"
            style={{ fontSize: 'clamp(1rem, 1.85vw, 1.28rem)' }}
          />

          {/* Highlights Grid */}
          <div className="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 px-2">
            {ABOUT_HIGHLIGHTS.map((item, index) => (
              <FadeIn key={item.label} delay={0.1 + index * 0.1} y={24}>
                <div className="h-full rounded-3xl border border-[#D7E2EA]/15 bg-[#121215]/85 px-6 py-5 text-center sm:text-left transition-colors duration-300 hover:border-[#D7E2EA]/35">
                  <span className="hero-heading block font-black uppercase tracking-tight text-2xl sm:text-3xl leading-none">
                    {item.value}
                  </span>
                  <h3 className="text-[#D7E2EA] font-medium uppercase tracking-wider text-xs sm:text-sm mt-2.5">
                    {item.label}
                  </h3>
                  <p className="text-[#D7E2EA]/65 font-light text-xs sm:text-sm leading-relaxed mt-1.5">
                    {item.detail}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>

          {/* Specialty Tags */}
          <FadeIn delay={0.3} y={20}>
            <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-2xl px-2">
              {ABOUT_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="px-4 py-1.5 rounded-full border border-[#D7E2EA]/20 bg-white/[0.03] text-[#D7E2EA]/85 text-xs sm:text-sm tracking-wide"
                >
                  {tag}
                </span>
              ))}
            </div>
          </FadeIn>
        </div>

        <div className="mt-12 sm:mt-16 md:mt-20">
          <FadeIn delay={0.2} y={20}>
            <ContactButton />
          </FadeIn>
        </div>
      </div>
    </section>
  );
};

/**
 * 4. SERVICES SECTION
 */
const ServicesSection: React.FC = () => {
  return (
    <section
      id="services"
      className="w-full bg-white text-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32 relative z-10"
    >
      <div className="max-w-5xl mx-auto">
        <FadeIn delay={0} y={40}>
          <h2
            className="text-[#0C0C0C] font-black uppercase text-center leading-none tracking-tight mb-16 sm:mb-20 md:mb-28"
            style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
          >
            Serviços
          </h2>
        </FadeIn>

        <div className="flex flex-col">
          {SERVICES_DATA.map((service, index) => (
            <FadeIn key={service.number} delay={index * 0.1} y={30}>
              <div
                className={`flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-10 md:gap-16 py-8 sm:py-10 md:py-12 transition-colors duration-300 hover:bg-[#0C0C0C]/[0.02] px-2 sm:px-4 rounded-2xl ${
                  index === 0 ? 'border-t' : ''
                } border-b`}
                style={{ borderColor: 'rgba(12, 12, 12, 0.15)' }}
              >
                {/* Left: Service Number */}
                <span
                  className="font-black text-[#0C0C0C] leading-none shrink-0 select-none"
                  style={{ fontSize: 'clamp(3rem, 10vw, 140px)' }}
                >
                  {service.number}
                </span>

                {/* Right: Stacked Title + Description */}
                <div className="flex flex-col gap-2 sm:gap-3">
                  <h3
                    className="font-medium uppercase text-[#0C0C0C] leading-tight tracking-wide"
                    style={{ fontSize: 'clamp(1.15rem, 2.2vw, 2.1rem)' }}
                  >
                    {service.title}
                  </h3>
                  <p
                    className="font-light leading-relaxed max-w-2xl text-[#0C0C0C] opacity-60"
                    style={{ fontSize: 'clamp(0.9rem, 1.6vw, 1.25rem)' }}
                  >
                    {service.description}
                  </p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * 5. PROJECTS SECTION (Sticky Stacking Cards)
 */
interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  totalCards: number;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
  onSelectProject: (project: ProjectItem) => void;
}

const ProjectWebsiteSection: React.FC<{ mockupId: ProjectMockupId }> =
  React.memo(({ mockupId }) => {
    const hoverWrap =
      'w-full h-full relative overflow-hidden select-none transition-transform duration-700 hover:scale-[1.03]';

    if (mockupId === 'veloce-hero') {
      return (
        <div
          className={`${hoverWrap} bg-[#090B10]`}
          style={{ containerType: 'inline-size' }}
        >
          <img
            src="./assets/demos/car-1.jpg"
            alt="Veloce Motors - Página Inicial"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07090D]/95 via-[#07090D]/60 to-transparent" />
          <div
            className="relative z-10 w-full h-full flex flex-col justify-between text-white"
            style={{ padding: '4.5cqw 5cqw' }}
          >
            <div className="flex items-center justify-between">
              <span className="font-black tracking-wider" style={{ fontSize: '2.8cqw' }}>
                VELOCE
              </span>
              <div className="flex items-center text-white/75" style={{ gap: '3cqw', fontSize: '2cqw' }}>
                <span>Estoque</span>
                <span>Financiamento</span>
                <span>Avaliação</span>
              </div>
              <span
                className="rounded-full bg-white text-neutral-950 font-semibold"
                style={{ fontSize: '1.9cqw', padding: '0.8cqw 2.2cqw' }}
              >
                WhatsApp
              </span>
            </div>

            <div className="my-auto" style={{ maxWidth: '58cqw' }}>
              <span
                className="inline-block uppercase tracking-[0.16em] text-sky-300 font-semibold"
                style={{ fontSize: '1.8cqw', marginBottom: '1.2cqw' }}
              >
                LAUDO CAUTELAR 100% APROVADO
              </span>
              <h4
                className="font-bold tracking-tight"
                style={{ fontSize: '5.5cqw', lineHeight: 1.05 }}
              >
                Seminovos com procedência e garantia.
              </h4>
              <p
                className="text-white/75"
                style={{ fontSize: '2.25cqw', lineHeight: 1.35, marginTop: '1.4cqw' }}
              >
                Mais de 150 veículos periciados em 120 itens e aprovação imediata.
              </p>
              <div className="flex items-center" style={{ gap: '1.8cqw', marginTop: '2.5cqw' }}>
                <span
                  className="rounded-full bg-white text-neutral-950 font-semibold"
                  style={{ fontSize: '2cqw', padding: '1.2cqw 3cqw' }}
                >
                  Ver Estoque
                </span>
                <span
                  className="rounded-full border border-white/30 text-white"
                  style={{ fontSize: '2cqw', padding: '1.2cqw 2.8cqw' }}
                >
                  Simular Parcela
                </span>
              </div>
            </div>

            <div
              className="flex items-center justify-between border-t border-white/15 text-white/80"
              style={{ paddingTop: '2cqw', fontSize: '2cqw' }}
            >
              <span><strong className="text-white">150+</strong> Veículos revisados</span>
              <span><strong className="text-white">1 Ano</strong> de Garantia</span>
              <span><strong className="text-white">15 min</strong> Aprovação</span>
            </div>
          </div>
        </div>
      );
    }

    if (mockupId === 'veloce-estoque') {
      return (
        <div
          className={`${hoverWrap} bg-[#0B0D12] text-white`}
          style={{ containerType: 'inline-size' }}
        >
          <div
            className="w-full h-full flex flex-col justify-between"
            style={{ padding: '3.2cqw 4cqw' }}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sky-300 uppercase tracking-widest block" style={{ fontSize: '1.7cqw' }}>
                  Catálogo Premium
                </span>
                <h4 className="font-bold" style={{ fontSize: '3.4cqw', lineHeight: 1.1 }}>
                  Destaques do Estoque
                </h4>
              </div>
              <div className="flex items-center" style={{ gap: '1.2cqw', fontSize: '1.8cqw' }}>
                <span className="rounded-full bg-white text-neutral-950 font-semibold" style={{ padding: '0.6cqw 1.8cqw' }}>
                  Todos
                </span>
                <span className="rounded-full bg-white/10 text-white/75" style={{ padding: '0.6cqw 1.8cqw' }}>
                  SUVs
                </span>
                <span className="rounded-full bg-white/10 text-white/75" style={{ padding: '0.6cqw 1.8cqw' }}>
                  Esportivos
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2" style={{ gap: '2.5cqw' }}>
              <div className="rounded-[2.4cqw] bg-white/5 border border-white/10 overflow-hidden flex items-center" style={{ padding: '1.4cqw', gap: '2cqw' }}>
                <img
                  src="./assets/demos/car-1.jpg"
                  alt="SUV Coupé"
                  loading="lazy"
                  className="rounded-[1.6cqw] object-cover shrink-0"
                  style={{ width: '16cqw', height: '12cqw' }}
                />
                <div className="min-w-0">
                  <div className="font-semibold truncate" style={{ fontSize: '2.3cqw' }}>Macan S 3.0</div>
                  <div className="text-white/60" style={{ fontSize: '1.8cqw' }}>2023 • 18 mil km</div>
                  <div className="text-sky-300 font-bold" style={{ fontSize: '2.2cqw', marginTop: '0.6cqw' }}>
                    R$ 418.900
                  </div>
                </div>
              </div>

              <div className="rounded-[2.4cqw] bg-white/5 border border-white/10 overflow-hidden flex items-center" style={{ padding: '1.4cqw', gap: '2cqw' }}>
                <img
                  src="./assets/demos/car-2.jpg"
                  alt="Coupé Esportivo"
                  loading="lazy"
                  className="rounded-[1.6cqw] object-cover shrink-0"
                  style={{ width: '16cqw', height: '12cqw' }}
                />
                <div className="min-w-0">
                  <div className="font-semibold truncate" style={{ fontSize: '2.3cqw' }}>M4 Coupé</div>
                  <div className="text-white/60" style={{ fontSize: '1.8cqw' }}>2022 • 12 mil km</div>
                  <div className="text-sky-300 font-bold" style={{ fontSize: '2.2cqw', marginTop: '0.6cqw' }}>
                    R$ 529.000
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (mockupId === 'veloce-simulador') {
      return (
        <div
          className={`${hoverWrap} bg-[#090B10] text-white`}
          style={{ containerType: 'inline-size' }}
        >
          <img
            src="./assets/demos/car-2.jpg"
            alt="Simulação Veloce"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07090D] via-[#07090D]/85 to-[#07090D]/60" />
          <div
            className="relative z-10 w-full h-full grid grid-cols-12 items-center"
            style={{ padding: '3.6cqw 4.2cqw', gap: '3cqw' }}
          >
            <div className="col-span-6 flex flex-col justify-center">
              <span className="text-sky-300 uppercase tracking-widest font-semibold" style={{ fontSize: '1.7cqw' }}>
                Financiamento Fácil
              </span>
              <h4 className="font-bold" style={{ fontSize: '3.7cqw', lineHeight: 1.08, marginTop: '0.8cqw' }}>
                Simule sua parcela na hora
              </h4>
              <div className="flex flex-col text-white/80" style={{ gap: '0.9cqw', marginTop: '1.8cqw', fontSize: '2cqw' }}>
                <span>✓ Taxas a partir de 0,99% a.m.</span>
                <span>✓ Seu usado entra na troca</span>
                <span>✓ Aprovação digital em 15 min</span>
              </div>
            </div>

            <div
              className="col-span-6 rounded-[2.6cqw] bg-white/10 border border-white/20 flex flex-col justify-between"
              style={{ padding: '2.6cqw' }}
            >
              <div className="flex justify-between text-white/75" style={{ fontSize: '1.9cqw' }}>
                <span>Entrada</span>
                <strong className="text-white">R$ 85.000</strong>
              </div>
              <div className="w-full rounded-full bg-white/20 overflow-hidden" style={{ height: '1.1cqw', margin: '1.4cqw 0' }}>
                <div className="bg-sky-300 h-full w-2/3 rounded-full" />
              </div>
              <div className="flex justify-between items-baseline" style={{ marginBottom: '1.6cqw' }}>
                <span className="text-white/75" style={{ fontSize: '1.9cqw' }}>48x fixas de</span>
                <strong className="text-sky-300" style={{ fontSize: '3.1cqw' }}>R$ 4.290</strong>
              </div>
              <span
                className="w-full text-center rounded-full bg-white text-neutral-950 font-semibold"
                style={{ fontSize: '2cqw', padding: '1.1cqw 2cqw' }}
              >
                Solicitar Aprovação
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (mockupId === 'horizonte-hero') {
      return (
        <div
          className={`${hoverWrap} bg-[#0B0A09]`}
          style={{ containerType: 'inline-size' }}
        >
          <img
            src="./assets/demos/imob-1.jpg"
            alt="Horizonte Imóveis - Página Inicial"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0908]/90 via-[#0A0908]/50 to-transparent" />
          <div
            className="relative z-10 w-full h-full flex flex-col justify-between text-white"
            style={{ padding: '4.5cqw 5cqw' }}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold tracking-widest" style={{ fontSize: '2.6cqw' }}>
                HORIZONTE
              </span>
              <div className="flex items-center text-white/80" style={{ gap: '3cqw', fontSize: '2cqw' }}>
                <span>Imóveis</span>
                <span>Lançamentos</span>
                <span>Concierge</span>
              </div>
              <span
                className="rounded-full bg-[#E5C99B] text-neutral-950 font-semibold"
                style={{ fontSize: '1.9cqw', padding: '0.8cqw 2.2cqw' }}
              >
                Agendar
              </span>
            </div>

            <div className="my-auto" style={{ maxWidth: '58cqw' }}>
              <span
                className="inline-block uppercase tracking-[0.18em] text-[#E5C99B] font-semibold"
                style={{ fontSize: '1.8cqw', marginBottom: '1.2cqw' }}
              >
                IMOBILIÁRIA ALTO PADRÃO
              </span>
              <h4
                className="font-bold tracking-tight"
                style={{ fontSize: '5.5cqw', lineHeight: 1.05 }}
              >
                Seu novo endereço começa aqui.
              </h4>
              <p
                className="text-white/80"
                style={{ fontSize: '2.25cqw', lineHeight: 1.35, marginTop: '1.4cqw' }}
              >
                Casas exclusivas e coberturas com arquitetura autoral e vista definitiva.
              </p>
              <span
                className="inline-block rounded-full bg-[#E5C99B] text-neutral-950 font-semibold"
                style={{ fontSize: '2.1cqw', padding: '1.3cqw 3.2cqw', marginTop: '2.5cqw' }}
              >
                Agendar Visita Privada
              </span>
            </div>

            <div
              className="rounded-full bg-black/55 border border-white/20 flex items-center justify-between"
              style={{ padding: '1.2cqw 1.6cqw 1.2cqw 3cqw', fontSize: '1.95cqw' }}
            >
              <span className="text-white/75">Bairro ou Cidade</span>
              <span className="text-white/40">|</span>
              <span className="text-white/75">Casa ou Cobertura</span>
              <span
                className="rounded-full bg-white text-neutral-950 font-semibold"
                style={{ padding: '0.8cqw 2.4cqw', fontSize: '1.85cqw' }}
              >
                Buscar Imóveis
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (mockupId === 'horizonte-vitrine') {
      return (
        <div
          className={`${hoverWrap} bg-[#F4EFE6] text-neutral-900`}
          style={{ containerType: 'inline-size' }}
        >
          <div
            className="w-full h-full flex flex-col justify-between"
            style={{ padding: '3.2cqw 4cqw' }}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-amber-800 uppercase tracking-widest font-semibold block" style={{ fontSize: '1.7cqw' }}>
                  Curadoria Exclusiva
                </span>
                <h4 className="font-bold" style={{ fontSize: '3.4cqw', lineHeight: 1.1 }}>
                  Imóveis Selecionados
                </h4>
              </div>
              <span
                className="rounded-full bg-neutral-900 text-white font-medium"
                style={{ fontSize: '1.8cqw', padding: '0.7cqw 2cqw' }}
              >
                Ver Todos →
              </span>
            </div>

            <div className="grid grid-cols-2" style={{ gap: '2.5cqw' }}>
              <div className="rounded-[2.4cqw] bg-white border border-black/10 shadow-sm overflow-hidden flex items-center" style={{ padding: '1.4cqw', gap: '2cqw' }}>
                <img
                  src="./assets/demos/imob-detail.jpg"
                  alt="Villa Brisa"
                  loading="lazy"
                  className="rounded-[1.6cqw] object-cover shrink-0"
                  style={{ width: '16cqw', height: '12cqw' }}
                />
                <div className="min-w-0">
                  <div className="font-bold truncate" style={{ fontSize: '2.2cqw' }}>Villa Brisa</div>
                  <div className="text-neutral-600" style={{ fontSize: '1.75cqw' }}>4 Suítes • 540 m²</div>
                  <div className="text-amber-900 font-bold" style={{ fontSize: '2.15cqw', marginTop: '0.6cqw' }}>
                    R$ 6,8 Mi
                  </div>
                </div>
              </div>

              <div className="rounded-[2.4cqw] bg-white border border-black/10 shadow-sm overflow-hidden flex items-center" style={{ padding: '1.4cqw', gap: '2cqw' }}>
                <img
                  src="./assets/demos/imob-2.jpg"
                  alt="Skyline Parque"
                  loading="lazy"
                  className="rounded-[1.6cqw] object-cover shrink-0"
                  style={{ width: '16cqw', height: '12cqw' }}
                />
                <div className="min-w-0">
                  <div className="font-bold truncate" style={{ fontSize: '2.2cqw' }}>Skyline Parque</div>
                  <div className="text-neutral-600" style={{ fontSize: '1.75cqw' }}>3 Suítes • 280 m²</div>
                  <div className="text-amber-900 font-bold" style={{ fontSize: '2.15cqw', marginTop: '0.6cqw' }}>
                    R$ 4,2 Mi
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // horizonte-tour
    return (
      <div
        className={`${hoverWrap} bg-[#111216] text-white`}
        style={{ containerType: 'inline-size' }}
      >
        <div
          className="w-full h-full grid grid-cols-12 items-center"
          style={{ padding: '3.6cqw 4.2cqw', gap: '3.2cqw' }}
        >
          <div className="col-span-6 relative h-full max-h-[34cqw] rounded-[2.6cqw] overflow-hidden border border-white/10">
            <img
              src="./assets/demos/imob-detail.jpg"
              alt="Arquitetura Horizonte"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <span
              className="absolute top-[1.6cqw] left-[1.6cqw] rounded-full bg-black/70 text-[#E5C99B] font-semibold"
              style={{ fontSize: '1.7cqw', padding: '0.6cqw 1.6cqw' }}
            >
              Tour Virtual 3D
            </span>
          </div>

          <div className="col-span-6 flex flex-col justify-center">
            <span className="text-[#E5C99B] uppercase tracking-widest font-semibold" style={{ fontSize: '1.7cqw' }}>
              Projeto Autoral
            </span>
            <h4 className="font-bold" style={{ fontSize: '3.4cqw', lineHeight: 1.08, marginTop: '0.8cqw' }}>
              Arquitetura pensada nos detalhes
            </h4>
            <p className="text-white/70" style={{ fontSize: '1.95cqw', lineHeight: 1.35, marginTop: '1.2cqw' }}>
              540 m² privativos, piscina de borda infinita e automação residencial completa.
            </p>
            <span
              className="inline-block self-start rounded-full bg-[#E5C99B] text-neutral-950 font-semibold"
              style={{ fontSize: '1.95cqw', padding: '1.1cqw 2.6cqw', marginTop: '2cqw' }}
            >
              Baixar Book Digital
            </span>
          </div>
        </div>
      </div>
    );
  });

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  progress,
  range,
  targetScale,
}) => {
  const scale = useTransform(progress, range, [1, targetScale]);

  return (
    <div className="min-h-[380px] sm:min-h-[500px] md:h-[85vh] md:min-h-[560px] flex items-start justify-center sticky top-20 sm:top-24 md:top-28">
      <motion.article
        style={{
          scale,
          top: `${index * 28}px`,
          transformOrigin: 'top center',
        }}
        className="relative w-full max-w-6xl rounded-[32px] sm:rounded-[50px] md:rounded-[60px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-3.5 sm:p-6 md:p-8 shadow-[0_-10px_40px_rgba(0,0,0,0.85)]"
      >
        {/* Top Row: Number, Category, Title & Live Project Button */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 sm:mb-6 md:mb-8 px-1 sm:px-2">
          <div className="flex items-center gap-4 sm:gap-6 md:gap-8">
            <span
              className="font-black text-[#D7E2EA] leading-none select-none"
              style={{ fontSize: 'clamp(2.5rem, 7vw, 96px)' }}
            >
              {project.number}
            </span>

            <div className="flex flex-col">
              <span className="text-xs sm:text-sm uppercase tracking-widest text-[#D7E2EA]/60 font-light">
                {project.category}
              </span>
              <h3
                className="font-medium uppercase text-[#D7E2EA] leading-tight tracking-wide"
                style={{ fontSize: 'clamp(1.1rem, 2.3vw, 2.1rem)' }}
              >
                {project.title}
              </h3>
            </div>
          </div>

          {project.liveUrl && <LiveProjectButton href={project.liveUrl} />}
        </div>

        {/* Bottom Row: Two-column asymmetric image grid (2 horizontal left + 1 vertical right) */}
        <div className="flex flex-row items-stretch gap-2.5 sm:gap-5 md:gap-6">
          {/* Left Column: 2 stacked horizontal images or site sections */}
          <div className="w-[46%] md:w-[40%] flex flex-col gap-2.5 sm:gap-5 md:gap-6">
            <div className="w-full h-[92px] sm:h-[150px] md:h-[215px] overflow-hidden rounded-[20px] sm:rounded-[40px] md:rounded-[48px] bg-[#161618]">
              {project.col1Mockup1 ? (
                <ProjectWebsiteSection mockupId={project.col1Mockup1} />
              ) : (
                <img
                  src={project.col1Img1}
                  alt={`${project.title} - Detalhe 1`}
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                />
              )}
            </div>

            <div className="w-full h-[98px] sm:h-[160px] md:h-[315px] overflow-hidden rounded-[20px] sm:rounded-[40px] md:rounded-[48px] bg-[#161618]">
              {project.col1Mockup2 ? (
                <ProjectWebsiteSection mockupId={project.col1Mockup2} />
              ) : (
                <img
                  src={project.col1Img2}
                  alt={`${project.title} - Detalhe 2`}
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                />
              )}
            </div>
          </div>

          {/* Right Column: 1 vertical/tall image or site section */}
          <div className="w-[54%] md:w-[60%]">
            <div className="w-full h-[200px] sm:h-[330px] md:h-full overflow-hidden rounded-[20px] sm:rounded-[40px] md:rounded-[48px] bg-[#0B0B0D]">
              {project.col2Mockup ? (
                <ProjectWebsiteSection mockupId={project.col2Mockup} />
              ) : (
                <img
                  src={project.col2Img}
                  alt={`${project.title} - Visão Principal`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                />
              )}
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
};

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
  onOpenContact: () => void;
}

const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  onSelectProject,
  onOpenContact,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <section
      id="projects"
      className="w-full bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 relative z-20 px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-24 sm:pb-32"
    >
      <div className="max-w-6xl mx-auto">
        <FadeIn delay={0} y={40}>
          <h2
            className="hero-heading font-black uppercase text-center leading-none tracking-tight mb-14 sm:mb-20 md:mb-24"
            style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
          >
            Projetos
          </h2>
        </FadeIn>

        {/* Stacking Cards Container */}
        <div ref={containerRef} className="relative">
          {PROJECTS_DATA.map((project, index) => {
            const targetScale =
              1 - (PROJECTS_DATA.length - 1 - index) * 0.03;
            const startRange = index * (1 / PROJECTS_DATA.length);

            return (
              <ProjectCard
                key={project.number}
                project={project}
                index={index}
                totalCards={PROJECTS_DATA.length}
                progress={scrollYProgress}
                range={[startRange, 1]}
                targetScale={targetScale}
                onSelectProject={onSelectProject}
              />
            );
          })}
        </div>

        {/* Minimal Footer CTA inside dark section */}
        <div className="mt-16 sm:mt-24 pt-12 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-[#D7E2EA]/60 uppercase text-xs sm:text-sm tracking-widest">
              Pronto para elevar sua presença digital?
            </p>
            <p className="text-[#D7E2EA] text-lg sm:text-2xl font-medium uppercase mt-1">
              Vamos criar seu próximo site estratégico
            </p>
          </div>
          <ContactButton />
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// MODALS (CONTACT & PROJECT PREVIEW)
// ============================================================================

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState('Landing page');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setMessage('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
          onClick={resetAndClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[36px] border-2 border-[#D7E2EA]/30 bg-[#0C0C0C] p-6 sm:p-8 md:p-10 text-[#D7E2EA] relative shadow-2xl"
          >
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Fechar janela de contato"
              className="absolute top-6 right-6 w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-[#D7E2EA] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {submitted ? (
              <div className="py-8 text-center flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                  Mensagem enviada!
                </h3>
                <p className="text-[#D7E2EA]/75 font-light max-w-sm leading-relaxed">
                  Obrigado pelo contato, {name}. Retornarei em breve com uma
                  proposta estratégica para o seu projeto.
                </p>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="mt-4 rounded-full border-2 border-[#D7E2EA] px-8 py-3 text-xs sm:text-sm uppercase tracking-widest font-medium hover:bg-[#D7E2EA]/10 transition-colors cursor-pointer"
                >
                  Voltar ao portfólio
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#D7E2EA]/60 mb-2">
                  <Sparkles className="w-4 h-4 text-[#B600A8]" />
                  <span>Novo Projeto</span>
                </div>
                <h3 className="hero-heading text-3xl sm:text-4xl font-black uppercase leading-none mb-2">
                  Vamos conversar
                </h3>
                <p className="text-sm sm:text-base text-[#D7E2EA]/70 font-light mb-6">
                  Conte sobre sua ideia e vamos transformar visitas em
                  clientes.
                </p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#D7E2EA]/70 mb-1.5">
                      Seu Nome
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Lucas Almeida"
                      className="w-full rounded-2xl bg-white/5 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B600A8] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#D7E2EA]/70 mb-1.5">
                      Seu E-mail
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@empresa.com.br"
                      className="w-full rounded-2xl bg-white/5 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B600A8] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#D7E2EA]/70 mb-1.5">
                      Tipo de Projeto
                    </label>
                    <select
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="w-full rounded-2xl bg-[#161618] border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#B600A8] transition-colors"
                    >
                      <option value="Landing page">01 - Landing page</option>
                      <option value="Site institucional">
                        02 - Site institucional
                      </option>
                      <option value="Loja virtual">03 - Loja virtual</option>
                      <option value="Design responsivo">
                        04 - Design responsivo
                      </option>
                      <option value="Otimização SEO">
                        05 - Otimização SEO
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#D7E2EA]/70 mb-1.5">
                      Detalhes do Projeto
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Descreva brevemente seus objetivos e prazos..."
                      className="w-full rounded-2xl bg-white/5 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B600A8] transition-colors resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="mt-2 w-full rounded-full text-white font-medium uppercase tracking-widest py-3.5 px-8 text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]"
                    style={{
                      background:
                        'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
                      boxShadow:
                        '0px 4px 4px rgba(181, 1, 167, 0.25), 4px 4px 12px #7721B1 inset',
                      outline: '2px solid white',
                      outlineOffset: '-3px',
                    }}
                  >
                    <span>Enviar Solicitação</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onOpenContact: () => void;
}

const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onOpenContact,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-[36px] sm:rounded-[44px] border-2 border-[#D7E2EA]/40 bg-[#0C0C0C] p-6 sm:p-8 md:p-10 text-[#D7E2EA] relative my-auto shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar prévia do projeto"
              className="absolute top-6 right-6 w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-[#D7E2EA] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-wrap items-baseline gap-3 mb-2">
              <span className="text-sm uppercase tracking-widest text-[#D7E2EA]/60">
                {project.number} • {project.category} • {project.year}
              </span>
            </div>

            <h3 className="hero-heading text-3xl sm:text-5xl font-black uppercase leading-none mb-4">
              {project.title}
            </h3>

            <p className="text-[#D7E2EA]/80 font-light text-base sm:text-lg leading-relaxed max-w-2xl mb-6">
              {project.description}
            </p>

            <div className="flex flex-wrap gap-2 mb-6">
              {project.deliverables.map((item) => (
                <span
                  key={item}
                  className="px-4 py-1.5 rounded-full border border-[#D7E2EA]/25 text-xs uppercase tracking-wider text-[#D7E2EA]"
                >
                  {item}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <img
                src={project.col2Img}
                alt={`${project.title} principal`}
                className="w-full h-56 sm:h-64 object-cover rounded-3xl md:col-span-2"
              />
              <div className="flex flex-col gap-4">
                <img
                  src={project.col1Img1}
                  alt={`${project.title} tela 1`}
                  className="w-full h-28 sm:h-[120px] object-cover rounded-3xl"
                />
                <img
                  src={project.col1Img2}
                  alt={`${project.title} tela 2`}
                  className="w-full h-28 sm:h-[120px] object-cover rounded-3xl"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
              <span className="text-xs sm:text-sm uppercase tracking-wider text-[#D7E2EA]/60">
                Quer um resultado nesse nível para a sua marca?
              </span>
              <ContactButton onClick={onClose} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// MAIN APP ENTRY POINT
// ============================================================================

export default function App() {
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  // Inject Google Font 'Kanit' and global theme styles
  useEffect(() => {
    document.title = 'Criador 3D & Web';

    const existingFont = document.querySelector(
      'link[href*="fonts.googleapis.com/css2?family=Kanit"]'
    );
    if (!existingFont) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;700;800;900&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <>
      <style>{`
        *, *::before, *::after {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        html, body, #root {
          background-color: #0C0C0C;
          font-family: 'Kanit', sans-serif;
          color: #D7E2EA;
          scroll-behavior: smooth;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        .hero-heading {
          background: linear-gradient(180deg, #646973 0%, #BBCCD7 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .aurora-container {
          width: 100%;
          height: 100%;
        }
        .aurora-container canvas {
          display: block;
          width: 100%;
          height: 100%;
        }
        @keyframes marquee-scroll-right {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0%, 0, 0);
          }
        }
        @keyframes marquee-scroll-left {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .marquee-auto-right {
          animation: marquee-scroll-right 36s linear infinite;
        }
        .marquee-auto-left {
          animation: marquee-scroll-left 36s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-auto-right,
          .marquee-auto-left {
            animation: none;
            transform: translate3d(-25%, 0, 0);
          }
        }
      `}</style>

      <main
        className="min-h-screen w-full bg-[#0C0C0C]"
        style={{ overflowX: 'clip', fontFamily: "'Kanit', sans-serif" }}
      >
        {/* 1. HERO SECTION */}
        <HeroSection
          onOpenContact={() => setIsContactOpen(true)}
          onNavigate={handleNavigate}
        />

        {/* 2. MARQUEE SECTION */}
        <MarqueeSection />

        {/* 3. ABOUT SECTION */}
        <AboutSection onOpenContact={() => setIsContactOpen(true)} />

        {/* 4. SERVICES SECTION */}
        <ServicesSection />

        {/* 5. PROJECTS SECTION */}
        <ProjectsSection
          onSelectProject={(proj) => setSelectedProject(proj)}
          onOpenContact={() => setIsContactOpen(true)}
        />

        {/* Interactive Modals */}
        <ContactModal
          isOpen={isContactOpen}
          onClose={() => setIsContactOpen(false)}
        />

        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onOpenContact={() => setIsContactOpen(true)}
        />
      </main>
    </>
  );
}