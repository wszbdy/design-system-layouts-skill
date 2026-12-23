#!/usr/bin/env node
/**
 * Build docs/catalog-all.json from the exact official component catalogs fetched
 * from React Bits, Aceternity UI, Motion Primitives, Cult UI, Animate UI, and Libraries.dev.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../docs/catalog-all.json');

const LIBRARIES = {
  'react-bits': { id: 'react-bits', name: 'React Bits', url: 'https://reactbits.dev/get-started/index', accent: '#00D8FF', desc: '文字、WebGL/Shader 背景、交互组件与微动效' },
  aceternity: { id: 'aceternity', name: 'Aceternity UI', url: 'https://ui.aceternity.com/components', accent: '#6366F1', desc: '高质感 3D 卡片、光束背景、首屏与滚动特效' },
  'motion-primitives': { id: 'motion-primitives', name: 'Motion Primitives', url: 'https://motion-primitives.com/docs', accent: '#18181B', desc: '克制丝滑的微交互、形变弹窗与文字原语' },
  'cult-ui': { id: 'cult-ui', name: 'Cult UI', url: 'https://www.cult-ui.com/docs', accent: '#EA580C', desc: '灵动岛、AI 提示输入、质感卡片与设备样机' },
  'animate-ui': { id: 'animate-ui', name: 'Animate UI', url: 'https://animate-ui.com/docs', accent: '#10B981', desc: '自带物理动画的 Radix/Base/Aria 完整 UI 原语库' },
  'libraries-dev': { id: 'libraries-dev', name: 'Libraries.dev', url: 'https://libraries.dev/', accent: '#E11D48', desc: 'AI 原生思考光球、声波光晕、液态金属与智能体头像' }
};

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// 1. React Bits — all 239 official free components from reactbits.dev/get-started/index
const RB_RAW = [
  ['Liquid Drag','Components'],['Particle Rays','Backgrounds'],['Activity Ribbon','Micro'],['Agent Gate','Micro'],
  ['Agent Relay','Micro'],['Chapter Rail','Micro'],['Context Meter','Micro'],['Focus Lens','Micro'],
  ['Fold Send','Micro'],['Ghost Complete','Micro'],['Key Reveal','Micro'],['Mention Deck','Micro'],
  ['Pin Cluster','Micro'],['Rewrite Diff','Micro'],['Signal Orb','Micro'],['Source Stack','Micro'],
  ['Time Wheel','Micro'],['Trim Range','Micro'],['Heatwave','Backgrounds'],['Line Spiral','Backgrounds'],
  ['Neon Glyphs','Backgrounds'],['Neon Logo','Animations'],['Holo Mosaic','Backgrounds'],['Gradient ASCII','Backgrounds'],
  ['Flux Lines','Backgrounds'],['Holo Card','Components'],['Crystalized Ball','Animations'],['Pattern Waves','Backgrounds'],
  ['Circular Carousel','Components'],['Micro Slats','Backgrounds'],['Flex Carousel','Components'],['Electric Logo','Animations'],
  ['Tech Text','Text Animations'],['Dither Veil','Animations'],['Shredder','Micro'],['Paper Crumple','Micro'],
  ['Flip Card','Micro'],['Tear Ticket','Micro'],['Bell Toggle','Micro'],['Branched Menu','Micro'],
  ['Call Chip','Micro'],['Code Slots','Micro'],['Comet Dial','Micro'],['Dodge Field','Micro'],
  ['Folder Float','Micro'],['Fuse Button','Micro'],['Glide Select','Micro'],['Hold Button','Micro'],
  ['Jelly Radio','Micro'],['Lattice Loader','Micro'],['Peek Rating','Micro'],['Prompt Bar','Micro'],
  ['Pulse Heart','Micro'],['Refine Frame','Micro'],['Rubber Segment','Micro'],['Scrub Field','Micro'],
  ['Slide Commit','Micro'],['Sling Button','Micro'],['Slosh Gauge','Micro'],['Spring Check','Micro'],
  ['Squish Switch','Micro'],['Status Mark','Micro'],['Swipe Row','Micro'],['Swipe Toast','Micro'],
  ['Thought Line','Micro'],['Voice Pill','Micro'],['Wake Slider','Micro'],['Warm Tooltip','Micro'],
  ['Shape Waves','Backgrounds'],['Aero Shards','Backgrounds'],['Ghost Fibers','Backgrounds'],['Infinite Spiral','Components'],
  ['CRT Warp','Backgrounds'],['Glow Cursor','Animations'],['Pixel Swap','Animations'],['Accordion Gallery','Components'],
  ['Acid Squares','Backgrounds'],['Depth Carousel','Components'],['Depth Text','Text Animations'],['Drift Wall','Components'],
  ['Echo Text','Text Animations'],['Elastic Mesh','Animations'],['Fold Text','Text Animations'],['Gradient Waves','Backgrounds'],
  ['Halftone Reveal','Animations'],['Light Tunnel','Backgrounds'],['Masked Heading','Text Animations'],['Molten Metal','Backgrounds'],
  ['Morph Slider','Components'],['Particle Text','Text Animations'],['Ripple Distortion','Animations'],['Scanner','Backgrounds'],
  ['Scroll Expand','Animations'],['Sliced Waves','Backgrounds'],['Split Flap Text','Text Animations'],['Stroke Text','Text Animations'],
  ['Swarm Cursor','Animations'],['Text Loop','Text Animations'],['Topography','Backgrounds'],['Warp Text','Text Animations'],
  ['Web Threads','Backgrounds'],['Cursor Grid','Animations'],['Option Wheel','Components'],['Specular Button','Components'],
  ['Curved Input','Components'],['Line Sidebar','Components'],['Strands','Animations'],['Ferrofluid','Backgrounds'],
  ['Lightfall','Backgrounds'],['Side Rays','Backgrounds'],['Dot Field','Backgrounds'],['Plasma Wave','Backgrounds'],
  ['Border Glow','Components'],['Line Waves','Backgrounds'],['Radar','Backgrounds'],['Soft Aurora','Backgrounds'],
  ['Shape Grid','Backgrounds'],['Magic Rings','Backgrounds'],['Orbit Images','Animations'],['Grainient','Backgrounds'],
  ['Pixel Snow','Backgrounds'],['Reflective Card','Components'],['Antigravity','Backgrounds'],['Light Pillar','Backgrounds'],
  ['Floating Lines','Backgrounds'],['Grid Scan','Backgrounds'],['Color Bends','Backgrounds'],['Ghost Cursor','Animations'],
  ['Laser Flow','Animations'],['Shuffle','Text Animations'],['Liquid Ether','Backgrounds'],['Staggered Menu','Components'],
  ['Pixel Blast','Backgrounds'],['Dome Gallery','Components'],['Gradual Blur','Animations'],['Prismatic Burst','Backgrounds'],
  ['Gradient Blinds','Backgrounds'],['Bubble Menu','Components'],['Electric Border','Animations'],['Prism','Backgrounds'],
  ['Logo Loop','Animations'],['Plasma','Backgrounds'],['Card Nav','Components'],['Pill Nav','Components'],
  ['Faulty Terminal','Backgrounds'],['Light Rays','Backgrounds'],['Sticker Peel','Animations'],['Galaxy','Backgrounds'],
  ['Text Type','Text Animations'],['Glass Surface','Components'],['Target Cursor','Animations'],['Dark Veil','Backgrounds'],
  ['Scroll Stack','Components'],['Ripple Grid','Backgrounds'],['Magic Bento','Components'],['Curved Loop','Text Animations'],
  ['Cubes','Animations'],['Fluid Glass','Components'],['Model Viewer','Components'],['Card Swap','Components'],
  ['Profile Card','Components'],['Chroma Grid','Components'],['Glare Hover','Animations'],['Beams','Backgrounds'],
  ['Dot Grid','Backgrounds'],['Scrambled Text','Text Animations'],['Silk','Backgrounds'],['Text Cursor','Text Animations'],
  ['Gooey Nav','Components'],['Folder','Components'],['Lightning','Backgrounds'],['Animated List','Components'],
  ['Metallic Paint','Animations'],['Dither','Backgrounds'],['Fuzzy Text','Text Animations'],['Glass Icons','Components'],
  ['Glitch Text','Text Animations'],['Threads','Backgrounds'],['Scroll Float','Text Animations'],['Scroll Reveal','Text Animations'],
  ['Balatro','Backgrounds'],['Counter','Components'],['Lanyard','Components'],['Circular Text','Text Animations'],
  ['Scroll Velocity','Text Animations'],['Carousel','Components'],['Meta Balls','Animations'],['Particles','Backgrounds'],
  ['Ribbons','Animations'],['Liquid Chrome','Backgrounds'],['Orb','Backgrounds'],['Aurora','Backgrounds'],
  ['Iridescence','Backgrounds'],['Stepper','Components'],['Circular Gallery','Components'],['Rotating Text','Text Animations'],
  ['Pixel Trail','Animations'],['Flowing Menu','Components'],['Image Trail','Animations'],['Flying Posters','Components'],
  ['Infinite Menu','Components'],['Shape Blur','Animations'],['Grid Distortion','Backgrounds'],['Letter Glitch','Backgrounds'],
  ['Falling Text','Text Animations'],['Tilted Card','Components'],['Pixel Transition','Animations'],['ASCII Text','Text Animations'],
  ['Pixel Card','Components'],['Text Pressure','Text Animations'],['Click Spark','Animations'],['Ballpit','Backgrounds'],
  ['True Focus','Text Animations'],['Variable Proximity','Text Animations'],['Decrypted Text','Text Animations'],['Noise','Animations'],
  ['Animated Content','Animations'],['Magnet Lines','Backgrounds'],['Splash Cursor','Animations'],['Waves','Backgrounds'],
  ['Bounce Cards','Components'],['Decay Card','Components'],['Elastic Slider','Components'],['Grid Motion','Backgrounds'],
  ['Star Border','Animations'],['Hyperspeed','Backgrounds'],['Spotlight Card','Components'],['Count Up','Text Animations'],
  ['Crosshair','Animations'],['Gradient Text','Text Animations'],['Shiny Text','Text Animations'],['Dock','Components'],
  ['Magnet','Animations'],['Masonry','Components'],['Fade Content','Animations'],['Stack','Components'],
  ['Blob Cursor','Animations'],['Blur Text','Text Animations'],['Split Text','Text Animations']
];

// 2. Aceternity UI — official free components from ui.aceternity.com/llms.txt (deduplicated, excluding setup guides)
const AC_RAW = [
  ['Gooey Input','Navigation','gooey-input','液态 SVG 滤镜展开搜索输入框'],
  ['Notch','Navigation','notch','顶部/底部可配置悬浮刘海导航栏'],
  ['Resizable Navbar','Navigation','resizable-navbar','随滚动自动缩放宽度的响应式导航'],
  ['Floating Dock','Navigation','floating-dock','macOS 风格悬浮放大停靠栏'],
  ['Floating Navbar','Navigation','floating-navbar','下滑隐藏、上滑浮现的悬浮导航栏'],
  ['Navbar Menu','Navigation','navbar-menu','悬停展开富内容面板的大导航菜单'],
  ['Sidebar','Navigation','sidebar','悬停自动展开的响应式侧边栏'],
  ['Animated Tabs','Navigation','tabs','平滑背景指示器切换的内容标签页'],
  ['3D Marquee','Hero & Gallery','3d-marquee','三维斜角透视网格跑马灯'],
  ['Background Lines','Backgrounds','background-lines','波浪轨迹动画 SVG 线条背景'],
  ['Aurora Background','Backgrounds','aurora-background','极光/南极光柔和流动渐变背景'],
  ['Background Beams','Backgrounds','background-beams','沿 SVG 路径穿行的空间射线光束'],
  ['Background Beams With Collision','Backgrounds','background-beams-with-collision','碰撞爆发粒子的动态光束背景'],
  ['Background Boxes','Backgrounds','background-boxes','悬停高亮的斜视角方格矩阵背景'],
  ['Background Cubes Grid','Backgrounds','background-cubes-grid','随光标波浪起伏的 3D 立方体网格'],
  ['Background Gradient','Backgrounds','background-gradient','环绕卡片/按钮的动态渐变光晕'],
  ['Background Gradient Animation','Backgrounds','background-gradient-animation','流畅漂移的多彩渐变氛围背景'],
  ['Background Ripple Effect','Backgrounds','background-ripple-effect','点击扩散水波涟漪的交互方格阵'],
  ['Cloud Shader','Backgrounds','cloud-shader','程序化飘动云层着色器背景'],
  ['Dither Shader','Backgrounds','dither-shader','复古像素有序抖动着色器效果'],
  ['Dotted Glow Background','Backgrounds','dotted-glow-background','呼吸闪烁的点阵微光背景'],
  ['Grid and Dot Backgrounds','Backgrounds','grid-and-dot-backgrounds','极简网格与圆点装饰背景'],
  ['Lamp Section Header','Backgrounds','lamp-effect','Linear 风格顶灯聚光区块标题'],
  ['Meteor Effect','Backgrounds','meteors','斜向划过的流星光束容器背景'],
  ['Noise Background','Backgrounds','noise-background','流动渐变叠加颗粒噪点质感背景'],
  ['Scales','Backgrounds','scales','斜向/横竖重复几何刻线背景'],
  ['Shooting Stars and Stars Background','Backgrounds','shooting-stars-and-stars-background','繁星背景叠加流星划过动画'],
  ['Sparkles','Backgrounds','sparkles','可配置的微粒星光背景或装饰层'],
  ['Spotlight','Backgrounds','spotlight','聚焦首屏核心区域的锥形聚光灯'],
  ['Spotlight New','Backgrounds','spotlight-new','双侧可调的新版聚光灯氛围背景'],
  ['Vortex Background','Backgrounds','vortex','旋转漩涡流光粒子氛围背景'],
  ['Wavy Background','Backgrounds','wavy-background','动态流动的多层彩色波浪背景'],
  ['Google Gemini Effect','Backgrounds','google-gemini-effect','滚动驱动的 Gemini 多轨发光 SVG 曲线'],
  ['Canvas Reveal Effect','Backgrounds','canvas-reveal-effect','Clerk 风格悬停扩散点阵画布特效'],
  ['Canvas Text','Text Effects','canvas-text','画布曲线流动裁剪而成的彩色文字'],
  ['Colourful Text','Text Effects','colourful-text','多彩缩放滤镜动态字符特效'],
  ['Container Text Flip','Text Effects','container-text-flip','宽度自适应翻转轮播词组容器'],
  ['Encrypted Text','Text Effects','encrypted-text','乱码字符逐步解密显现文本'],
  ['Flip Words','Text Effects','flip-words','动态翻转轮换核心关键词'],
  ['Hero Highlight','Text Effects','hero-highlight','首屏背景点阵与荧光高亮文字组合'],
  ['Layout Text Flip','Text Effects','layout-text-flip','带动周围排版平滑重排的翻转文字'],
  ['Pointer Highlight','Text Effects','pointer-highlight','视口出现时带指针框选的文字高亮'],
  ['Squiggly Text','Text Effects','squiggly-text','SVG 湍流滤镜手绘波浪扭动文字'],
  ['Text Flipping Board','Text Effects','text-flipping-board','机场翻页牌风格字符翻转公告板'],
  ['Text Generate Effect','Text Effects','text-generate-effect','页面加载时逐词淡入生成文字'],
  ['Text Hover Effect','Text Effects','text-hover-effect','x.ai 风格悬停描边渐变文字'],
  ['Text Reveal Card','Text Effects','text-reveal-card','滑动鼠标揭开底层隐藏文字卡片'],
  ['Typewriter Effect','Text Effects','typewriter-effect','经典模拟打字机逐字敲入效果'],
  ['3D Card Effect','Cards','3d-card-effect','悬停三维透视倾斜与元素 Z 轴浮起卡片'],
  ['3D Animated Pin','Cards','3d-pin','悬停弹出三维光柱定位针的产品卡片'],
  ['Card Spotlight','Cards','card-spotlight','悬停浮现径向聚光灯渐变卡片'],
  ['Card Stack','Cards','card-stack','定时自动循环叠放切换的评价卡片堆'],
  ['Comet Card','Cards','comet-card','Perplexity Comet 风格 3D 透视倾角卡片'],
  ['Direction Aware Hover','Cards','direction-aware-hover','感知鼠标切入方向的遮罩滑入卡片'],
  ['Draggable Card','Cards','draggable-card','可拖拽回弹且带倾角的物理卡片'],
  ['Evervault Card','Cards','evervault-card','悬停显现随机加密字符流的炫酷卡片'],
  ['Expandable Cards','Cards','expandable-card','点击共享元素平滑展开详情的卡片'],
  ['Focus Cards','Cards','focus-cards','悬停聚焦当前卡片并柔化模糊其余卡片'],
  ['Glare Card','Cards','glare-card','Linear 风格悬停镜面反光高光卡片'],
  ['Glowing Background Stars Card','Cards','glowing-stars-effect','内置闪烁星阵背景的悬停卡片'],
  ['Glowing Effect','Cards','glowing-effect','Cursor 风格自适应任意容器的边缘光晕'],
  ['Hover Border Gradient','Cards','hover-border-gradient','悬停扩展全容器的渐变发光边框'],
  ['Hover Effect','Cards','card-hover-effect','网格卡片间丝滑滑动追随的悬停背板'],
  ['Wobble Card','Cards','wobble-card','随鼠标位移轻微弹性晃动缩放卡片'],
  ['Liquid Glass','Special Effects','liquid-glass','模拟曲面折射与色散边缘的液态玻璃'],
  ['Lens','Special Effects','lens','悬停放大图片/视频局部的光学放大镜'],
  ['Chromatic Image','Special Effects','chromatic-image','随鼠标产生色散分离与位移的图片特效'],
  ['Pixelated Canvas','Special Effects','pixelated-canvas','图片像素化与光标扰动交互画布'],
  ['ASCII Art','Special Effects','ascii-art','任意图片转动态彩色 ASCII 字符画'],
  ['SVG Mask Effect','Special Effects','svg-mask-effect','鼠标移动圆形蒙版揭示底层隐藏内容'],
  ['Compare','Special Effects','compare','拖拽滑杆前后对比两张图片/代码'],
  ['Cover','Special Effects','container-cover','悬停进入星际光速穿越的包裹容器'],
  ['Webcam Pixel Grid','Special Effects','webcam-pixel-grid','实时摄像头复古像素矩阵特效'],
  ['3D Globe','Data & Media','3d-globe','带提示气泡与头像标记的 3D 交互地球'],
  ['GitHub Globe','Data & Media','github-globe','GitHub 首页同款弧线飞线 3D 地球'],
  ['World Map','Data & Media','world-map','程序化生成点阵世界地图与动态航线'],
  ['Apple Cards Carousel','Gallery & Scroll','apple-cards-carousel','Apple 官网风格平滑卡片轮播'],
  ['Carousel','Gallery & Scroll','carousel','带微交互滑动切换的定制轮播组件'],
  ['Images Slider','Gallery & Scroll','images-slider','支持键盘切换的全屏过渡图片轮播'],
  ['Infinite Moving Cards','Gallery & Scroll','infinite-moving-cards','无极平滑循环滚动的评价/卡片跑马灯'],
  ['Bento Grid','Layout & Scroll','bento-grid','带微动效的经典 Bento 网格布局'],
  ['Layout Grid','Layout & Scroll','layout-grid','点击网格项平滑放大展开的布局容器'],
  ['Container Scroll Animation','Layout & Scroll','container-scroll-animation','随滚动从 3D 倾斜展平的屏幕展示容器'],
  ['Macbook Scroll','Layout & Scroll','macbook-scroll','Fey.com 风格随滚动打开 MacBook 屏幕'],
  ['Hero Parallax','Layout & Scroll','hero-parallax','滚动驱动的多层旋转位移视差首屏'],
  ['Parallax Grid Scroll','Layout & Scroll','parallax-scroll','双列反向错位滚动的视差画廊网格'],
  ['Parallax Hero Images','Layout & Scroll','parallax-hero-images','鼠标驱动景深模糊淡入视差首屏图片'],
  ['Sticky Scroll Reveal','Layout & Scroll','sticky-scroll-reveal','左侧吸顶切换、右侧滚动叙事的展示区'],
  ['Timeline','Layout & Scroll','timeline','带吸顶年份与滚动光束追踪的时间轴'],
  ['Tracing Beam','Layout & Scroll','tracing-beam','随页面滚动速度伸缩的侧边追踪光束'],
  ['Magnetic Button','Controls & UI','magnetic-button','悬停向光标磁吸偏移、离开弹簧回弹按钮'],
  ['Moving Border','Controls & UI','moving-border','光弧沿圆角边框持续游走的聚焦按钮'],
  ['Stateful Button','Controls & UI','stateful-button','点击自动过渡加载态与完成态的状态按钮'],
  ['Tailwind CSS Buttons','Controls & UI','tailwindcss-buttons','多套开箱即用的动效按钮合集'],
  ['Placeholders And Vanish Input','Controls & UI','placeholders-and-vanish-input','轮播占位提示与提交时粒子消散输入框'],
  ['File Upload','Controls & UI','file-upload','带网格背景与拖拽微交互的文件上传区'],
  ['Signup Form','Controls & UI','signup-form','带微交互高光边框的登录注册表单'],
  ['Animated Modal','Overlays & Feedback','animated-modal','组合式平滑过渡动画弹窗'],
  ['Animated Testimonials','Overlays & Feedback','animated-testimonials','堆叠照片翻转切换的极简用户评价'],
  ['Animated Tooltip','Overlays & Feedback','animated-tooltip','跟随鼠标摆动的头像悬浮提示气泡'],
  ['Following Pointer','Overlays & Feedback','following-pointer','跟随指针飞行的自定义标签光标'],
  ['Link Preview','Overlays & Feedback','link-preview','悬停超链接弹出动态网页缩略图预览'],
  ['Tooltip Card','Overlays & Feedback','tooltip-card','悬停跟随光标的富文本卡片提示'],
  ['Images Badge','Overlays & Feedback','images-badge','悬停扇形展开多张缩略图的徽章'],
  ['Sticky Banner','Overlays & Feedback','sticky-banner','顶栏吸顶且下滑自动收起的通知横幅'],
  ['Image Generation Loader','Overlays & Feedback','image-generation-loader','模拟 AI 生图像素扫描与进度遮罩加载器'],
  ['Loaders','Overlays & Feedback','loader','多款极简高质感加载动画集合'],
  ['Multi Step Loader','Overlays & Feedback','multi-step-loader','适合长任务的多步骤清单进度加载器'],
  ['Keyboard','Mockups & Code','keyboard','带机械按键敲击音效的 Mac 交互键盘'],
  ['Terminal','Mockups & Code','terminal','带语法高亮与打字机输出的 Mac 终端'],
  ['Code Block','Mockups & Code','code-block','支持标签切换与高亮行的代码块组件']
];

// 3. Motion Primitives — all 33 official core components from ibelick/motion-primitives
const MP_RAW = [
  ['Accordion','Overlays & UI','平滑高度展开收起的手风琴组件'],
  ['Animated Background','Navigation & UI','丝滑滑动追随悬停/选中项的共享背景高亮'],
  ['Animated Group','Motion Core','为子元素列表提供统一错峰入场编排'],
  ['Animated Number','Numbers','数值变化时平滑补间过渡的数字展示'],
  ['Border Trail','Cards & FX','纤细流光沿容器圆角轨迹匀速巡航'],
  ['Carousel','Gallery','支持手势拖拽与指示器的顺滑轮播'],
  ['Cursor','Cursor & Micro','自定义弹性跟随光标与悬停状态变形'],
  ['Dialog','Overlays & UI','带缩放与背景渐隐过渡的无障碍弹窗'],
  ['Disclosure','Overlays & UI','轻量内容折叠与渐进披露容器'],
  ['Dock','Navigation & UI','指针靠近自动放大图标的桌面停靠栏'],
  ['Glow Effect','Cards & FX','为卡片与按钮包裹柔和多色呼吸环境光'],
  ['Image Comparison','Gallery','丝滑拖动分割线的双图前后对比器'],
  ['In View','Motion Core','元素进入视口时触发一次性优雅入场'],
  ['Infinite Slider','Gallery','支持悬停减速的无极平滑循环滚动带'],
  ['Magnetic','Controls','让按钮或图标对光标产生自然磁力吸附'],
  ['Morphing Dialog','Overlays & UI','从卡片共享元素无缝形变放大为详情弹窗'],
  ['Morphing Popover','Overlays & UI','触发按钮原地丝滑展开为浮层表单'],
  ['Progressive Blur','Special FX','边缘渐进式高斯模糊遮罩，消除生硬裁切'],
  ['Scroll Progress','Scroll','实时映射页面或容器阅读进度的进度条'],
  ['Sliding Number','Numbers','像机械里程表般按位上下滚动切换数字'],
  ['Spinning Text','Typography','围绕圆形轨迹匀速旋转的环形文字徽章'],
  ['Spotlight','Cards & FX','随鼠标移动照亮容器局部的柔和聚光斑'],
  ['Text Effect','Typography','按字/词/行灵活编排淡入、模糊、缩放文字动效'],
  ['Text Loop','Typography','在固定行内平滑上下轮换多组标语文字'],
  ['Text Morph','Typography','利用字符共享布局让两个词语平滑变形过渡'],
  ['Text Roll','Typography','悬停或入场时字符 3D 翻滚切换特效'],
  ['Text Scramble','Typography','随机乱码字符高速解密定格为目标文本'],
  ['Text Shimmer','Typography','一束细腻高光扫过文字表面的流光提示'],
  ['Text Shimmer Wave','Typography','叠加波浪起伏与高光扫掠的文字动效'],
  ['Tilt','Cards & FX','随光标位置自然 3D 倾斜的轻量物理容器'],
  ['Toolbar Dynamic','Navigation & UI','紧凑操作条点击原地展开为搜索/输入栏'],
  ['Toolbar Expandable','Navigation & UI','多标签工具条原地平滑展开对应设置面板'],
  ['Transition Panel','Overlays & UI','多步骤/多视图切换时高度与方向平滑过渡']
];

// 4. Cult UI — all official components from www.cult-ui.com/docs
const CU_RAW = [
  ['Prompt Composer','AI Inputs'],['Halo Search','AI Inputs'],['Prompt Library','AI Inputs'],['AI Instructions','AI Inputs'],
  ['AI Blob Warp','AI Inputs'],['Halo Dropzone','AI Inputs'],
  ['Choice Poll','Generative UI'],['Feature Poll','Generative UI'],['Poll Widget','Generative UI'],['Feature Voting','Generative UI'],
  ['Vote Tally','Generative UI'],['Agent Suggest','Generative UI'],['Card Stack','Generative UI'],['Speech Bubble','Generative UI'],
  ['Sortable List','Generative UI'],['Code Block','Generative UI'],['Terminal Animation','Generative UI'],['File Icons','Generative UI'],
  ['Analytics Chart','App & Workspace'],['Kanban Board','App & Workspace'],['Timer','App & Workspace'],['Collab Avatar','App & Workspace'],
  ['Collab Toolbar','App & Workspace'],
  ['Color Picker','Form Controls'],['Halo Input','Form Controls'],['Halo Field','Form Controls'],['Halo Select','Form Controls'],
  ['Halo Switch','Form Controls'],['Halo Segmented','Form Controls'],['Halo Toggle Group','Form Controls'],['Border Beam Input','Form Controls'],
  ['Halo Badge','Feedback & Status'],['Halo Progress','Feedback & Status'],['Halo Toast','Feedback & Status'],['Halo Notification','Feedback & Status'],
  ['Dynamic Island','Feedback & Status'],
  ['Direction Aware Tabs','Navigation & Overlays'],['Halo Tabs','Navigation & Overlays'],['Gradient Button Group','Navigation & Overlays'],
  ['MacOS Dock','Navigation & Overlays'],['Popover','Navigation & Overlays'],['Popover Form','Navigation & Overlays'],
  ['Floating Panel','Navigation & Overlays'],['Family Drawer','Navigation & Overlays'],['Side Panel','Navigation & Overlays'],
  ['Morph Surface','Navigation & Overlays'],['Expandable Screen','Navigation & Overlays'],
  ['Onboarding','Onboarding & Flows'],['Intro Disclosure','Onboarding & Flows'],['Wizard','Onboarding & Flows'],
  ['Expandable','Onboarding & Flows'],['Toolbar Expandable','Onboarding & Flows'],['Family Button','Onboarding & Flows'],
  ['Neumorph Button','Buttons'],['Texture Button','Buttons'],['Bg Animate Button','Buttons'],['Border Beam Button','Buttons'],
  ['Metal Button','Buttons'],['Cosmic Button','Buttons'],['Organic Button','Buttons'],['Halo Button','Buttons'],['Copy Button','Buttons'],
  ['Minimal Card','Cards'],['Cutout Card','Cards'],['Texture Card','Cards'],['Shift Card','Cards'],['Folded Card','Cards'],
  ['Shadow Card','Cards'],['Organic Card','Cards'],['Organic Card Small','Cards'],['Halo Card','Cards'],['Border Beam Card','Cards'],['Expandable Card','Cards'],
  ['Hero Dithering','Landing Pages'],['Hero Color Panels','Landing Pages'],['Hero Heatmap','Landing Pages'],['Hero Liquid Metal','Landing Pages'],
  ['Hero Static Radial Gradient','Landing Pages'],['Bg Media Hero','Landing Pages'],['Marketing Hero Analytics','Landing Pages'],
  ['Marketing Feature Code','Landing Pages'],['Feature Sticky Section','Landing Pages'],['Feature Carousel','Landing Pages'],
  ['Logo Carousel','Landing Pages'],['Tweet Grid','Landing Pages'],
  ['Gateway Endpoint Illustration','Illustrations'],['Gateway Route Illustration','Illustrations'],['Gateway SVG Illustration','Illustrations'],
  ['Illustration Card Grid','Illustrations'],['Illustration Cursor','Illustrations'],['Illustration Comment Bubble','Illustrations'],
  ['Illustration Fluid Rendering','Illustrations'],['Illustration Globe Vercel','Illustrations'],['Illustration Graph','Illustrations'],
  ['Tabs Illustration Vercel','Illustrations'],['Circuit Board','Illustrations'],['Fluid AI Workloads','Illustrations'],
  ['Security Checkpoint','Illustrations'],['Merging Bubbles','Illustrations'],['Globe (COBE)','Illustrations'],
  ['Browser Window','Media & Mockups'],['Apple iPhone 17 Pro Max','Media & Mockups'],['Apple Keyboard','Media & Mockups'],
  ['Apple Watch Ultra','Media & Mockups'],['Mac Screen','Media & Mockups'],['Apple Pro Display XDR','Media & Mockups'],
  ['3D Carousel','Media & Mockups'],['Hover Video Player','Media & Mockups'],['YouTube Video Player','Media & Mockups'],['Loading Carousel','Media & Mockups'],
  ['Grid Beam','Backgrounds & Effects'],['Fractal Grid','Backgrounds & Effects'],['Canvas Fractal Grid','Backgrounds & Effects'],
  ['Stripe Bg Guides','Backgrounds & Effects'],['Shader Lens Blur','Backgrounds & Effects'],['SVG Shapes','Backgrounds & Effects'],
  ['SVG Shapes Animated','Backgrounds & Effects'],['SVG Bands','Backgrounds & Effects'],['Texture Overlay','Backgrounds & Effects'],
  ['Distorted Glass','Backgrounds & Effects'],['Background Texture','Backgrounds & Effects'],['Edge Blur','Backgrounds & Effects'],
  ['Dither Image','Backgrounds & Effects'],['Fluted Glass','Backgrounds & Effects'],
  ['Text Animate','Typography'],['Typewriter','Typography'],['Rolling Number','Typography'],['Pixel Heading (Char)','Typography'],
  ['Pixel Heading (Word)','Typography'],['Pixel Paragraph','Typography'],['Pixel Paragraph Inv','Typography'],['Text Gif','Typography'],
  ['Gradient Heading','Typography'],['Neumorph Eyebrow','Typography'],['LightBoard','Typography'],['Squiggle Arrow','Typography']
];

// 5. Animate UI — all 82 official components from animate-ui.com/docs
const AU_RAW = [
  ...['Accordion','Alert Dialog','Carousel','Checkbox','Code Block','Collapsible','Combobox','Context Menu','Dialog','Drawer',
    'Dropdown Menu','Hover Card','Input OTP','Menubar','Navigation Menu','Pagination','Popover','Preview Link Card','Progress',
    'Questionnaire','Radio Group','Select','Sheet','Sidebar','Slider','Switch','Tabs','Toast','Toggle','Toggle Group','Tooltip'
  ].map((n) => [n, 'Components']),
  ...['Avatar Group','Bottom Navigation','Cursor','GitHub Stars','Motion Grid','Page Transition','Pinned List','Scroll Progress','Spring'
  ].map((n) => [n, 'Animate UI']),
  ...['Button','Copy Button','Flip Button','GitHub Stars Button','Icon Button','Liquid Button','Ripple Button','Theme Toggler Button'
  ].map((n) => [n, 'Buttons']),
  ...['Gradient Text','Highlight Text','Morphing Text','Rolling Text','Rotating Text','Shimmering Text','Sliding Text','Splitting Text','Swapping Text','Typing Text'
  ].map((n) => [n, 'Texts']),
  ...['Counting Number','Scrolling Number','Sliding Number'].map((n) => [n, 'Numbers']),
  ...['Auto Height','Blur Effect','Click Effect','Effect Wrapper','Fade Effect','Highlight Effect','Image Zoom','Magnetic Effect','Particles Effect','Scroll Fade','Shine Effect','Slide Effect','Tilt Effect','Zoom Effect'
  ].map((n) => [n, 'Effects']),
  ...['Bubble Background','Fireworks Background','Glyph Background','Gradient Background','Gravity Stars Background','Hexagon Background','Hole Background','Stars Background','Topography Background'
  ].map((n) => [n, 'Backgrounds'])
];

// 6. Libraries.dev — all 9 official packages + 3 on-device AI interaction models from github.com/jakubantalik/libraries.dev
const LD_RAW = [
  ['Border Beam','Effects','border-beam','https://libraries.dev/beam','游走于卡片、按钮或输入框圆角边框的柔和流光（支持 dither 与情绪模式）'],
  ['Thinking Orbs','AI Native','thinking-orbs','https://libraries.dev/orbs','AI 思考旋转光球——内置 9 种 AI 推理加载动效状态'],
  ['Bot Avatars','AI Native','bot-avatars','https://libraries.dev/avatars','灵动 AI 智能体头像——18 种高光造型与 4 种表情状态'],
  ['Liquid Gooey','Effects','liquid-gooey','https://libraries.dev/gooey','液态粘滞融合与果冻形变，同时保持前景文字锐利清晰'],
  ['Voice Glow','AI Native','voice-glow','https://libraries.dev/voice','随语音能量从对话底栏升腾的声波光晕（支持 mosaic/dither/dots/lines）'],
  ['Voice Ring','AI Native','voice-ring','https://libraries.dev/','环形 AI 实时语音能量波动环组件'],
  ['Liquid Metal','Effects','metal-fx','https://libraries.dev/metal','用于按钮、图标与徽章的拉丝液态金属光标反射特效'],
  ['Image Mosaic Reveal','Media','img-fx','https://libraries.dev/image','WebGL 像素马赛克平滑溶解显现为高清图片的加载器'],
  ['Distortion Waves','Transitions','distortion-waves','https://libraries.dev/distortion-waves','彩色流体扭曲波浪转场效果（支持横/纵/中心扩散）'],
  ['MagnetKit (Model)','AI Models','magnet-kit','https://libraries.dev/','端侧交互模型：预测意图并磁吸聚焦目标控件'],
  ['VoicePositionKit (Model)','AI Models','voice-position-kit','https://libraries.dev/','端侧语音位置感知模型：响应说话方位驱动界面'],
  ['Mood Recognition (Model)','AI Models','mood-recognition','https://libraries.dev/','端侧情绪感知模型：根据用户状态温和适配界面氛围']
];

// Visual Archetype + Unified Group Classifier + Chinese Summary Synthesizer
function classifyComponent(name, origCat, libId) {
  const n = name.toLowerCase();
  const c = origCat.toLowerCase();

  // Unified functional group
  let group = 'overlay-feedback';
  if (c.includes('background') || /aurora|beam|ray|wave|silk|star|galaxy|particle|firework|smoke|cloud|fog|veil|ether|plasma|vortex|hole|meteor|lightning|radar|scanner|topography|dither|grain|noise|prism|iridesc|chrome|molten|ferrofluid|balatro|ballpit|hyperspeed|warp|tunnel|blinds|slats|scales|boxes|dots|grid motion|grid scan|grid distortion|dot grid|dot field|ripple grid|acid squares|shape grid|shape waves|pixel snow|pixel blast|neon glyph|letter glitch|faulty terminal|hexagon|bubble background|gravity stars|fractal|stripe bg|fluted glass|distorted glass|background texture|texture overlay|svg bands|svg shapes|color bends|floating lines|flux lines|line spiral|line waves|magnet lines|threads|strands|web threads|magic rings|aero shards|ghost fibers|heatwave|lightfall|holo mosaic|gradient ascii|antigravity/.test(n)) {
    group = 'background';
  } else if (c.includes('text') || c.includes('typograph') || c.includes('number') || /text|heading|paragraph|typewriter|flip words|counter|count up|number|eyebrow|lightboard|squiggle|ascii text|shuffle|true focus|variable proximity|curved loop|split flap|echo text|fold text|depth text|warp text|stroke text|tech text/.test(n)) {
    group = 'typography';
  } else if (c.includes('ai') || c.includes('generative') || /orb|bot avatar|voice|agent|prompt|thought|context meter|rewrite diff|ghost complete|speech bubble|poll|vote|mood|magnetkit|crystalized/.test(n)) {
    group = 'ai-agent';
  } else if (c.includes('card') || /card|bento|border beam|border trail|border glow|electric border|moving border|star border|glowing effect|glow effect|spotlight|tilt|liquid glass|glass surface|fluid glass|morph surface|lanyard|folder|shredder|paper crumple|tear ticket/.test(n)) {
    group = 'card';
  } else if (c.includes('navigation') || /nav|dock|island|notch|tabs|menu|sidebar|toolbar|stepper|chapter rail|pagination|menubar|bottom navigation/.test(n)) {
    group = 'navigation';
  } else if (c.includes('button') || c.includes('form') || c.includes('control') || /button|input|select|switch|checkbox|radio|slider|toggle|picker|upload|form|magnetic|magnet|copy|rating|dial|gauge|commit|trim range|scrub|wheel|segment|otp|questionnaire|bell toggle|call chip/.test(n)) {
    group = 'button-form';
  } else if (/cursor|pointer|crosshair|spark|trail|ribbon|gooey|metal|lens|zoom|peel|confetti|click effect|shine|blur|fade|slide|spring|in view|animated group|animated content|auto height|page transition|distortion waves|scroll progress|tracing beam/.test(n)) {
    group = 'cursor-micro';
  } else if (c.includes('gallery') || c.includes('media') || c.includes('mockup') || c.includes('illustration') || c.includes('landing') || /carousel|gallery|marquee|slider|masonry|globe|map|compare|video|iphone|macbook|mac screen|watch|display|keyboard|browser|terminal|code block|hero|timeline|poster|orbit images|logo loop|drift wall|infinite spiral|model viewer|tweet|chart|kanban|timer|file icons|circuit|gateway|webcam/.test(n)) {
    group = 'gallery-media';
  }

  // Vivid Visual Demo Archetype (maps to 30+ bespoke animated visual previews)
  let visual = 'ui-widget';
  if (/orb|crystalized/.test(n)) visual = 'orb';
  else if (/voice/.test(n)) visual = 'voice';
  else if (/bot avatar|collab avatar|avatar/.test(n)) visual = 'bot';
  else if (/gooey|meta ball|merging bubble|ferrofluid|blob/.test(n)) visual = 'gooey';
  else if (/metal|chrome|specular|reflective|holo card/.test(n)) visual = 'metal';
  else if (/aurora|iridesc|color bend|ether|heatwave|cloud|veil|grainient|prism|gradient bg|gradient background|gradient wave|balatro|heatmap|color panel|radial gradient/.test(n)) visual = 'aurora';
  else if (/beam|ray|laser|pillar|lightfall|meteor|shooting star|hyperspeed|tunnel|lightning|tracing/.test(n)) visual = 'beams';
  else if (/star|galaxy|particle|snow|firework|sparkle|ballpit|bubble/.test(n)) visual = 'stars';
  else if (/wave|silk|plasma|thread|strand|spiral|vortex|hole|ribbon|flux|line wave|floating line|distortion/.test(n)) visual = 'waves';
  else if (/radar|scanner|target|crosshair|orbit|rings|comet dial|wheel/.test(n)) visual = 'radar';
  else if (/grid|dot|box|cube|hex|square|slat|scale|topograph|fractal|stripe|dither|halftone|pixel|mosaic|ascii|noise|chroma|bento|masonry/.test(n)) visual = 'grid-mosaic';
  else if (/scramble|decrypt|encrypt|glitch|fuzzy|faulty|key reveal|code slot/.test(n)) visual = 'text-scramble';
  else if (/shimmer|shiny|gradient text|gradient heading|colourful|neon/.test(n)) visual = 'text-shimmer';
  else if (/type|typing|text generate|thought line|ghost complete/.test(n)) visual = 'text-type';
  else if (/flip|rotat|loop|swap|roll|morph|flap|board/.test(n)) visual = 'text-flip';
  else if (/blur|focus|highlight|masked|squiggl|stroke|tech text|echo|fold text|depth text|warp text|pressure|proximity|falling/.test(n)) visual = 'text-blur';
  else if (/split|text animate|text effect|text cursor|pixel heading|pixel paragraph|scroll float|scroll reveal|scroll velocity|eyebrow/.test(n)) visual = 'text-split';
  else if (/circular text|spinning text|curved loop/.test(n)) visual = 'text-circle';
  else if (/count|number|timer|meter|gauge|progress|chart/.test(n)) visual = 'counter';
  else if (/border|glow|trail/.test(n) && !/pixel trail|image trail/.test(n)) visual = 'border-beam';
  else if (/3d|tilt|comet card|wobble|decay|glare|pin|draggable|lanyard|model viewer/.test(n)) visual = 'card-3d';
  else if (/spotlight|evervault|svg mask|lens|reveal card/.test(n)) visual = 'card-spotlight';
  else if (/texture|cutout|folded|shadow|minimal|organic|glass|fluted/.test(n)) visual = 'card-texture';
  else if (/shift|stack|swap|bounce|expandable|focus card|profile card|hover effect|direction aware hover|card/.test(n)) visual = 'card-shift';
  else if (/island|notch|call chip|banner|toast|notification/.test(n)) visual = 'island';
  else if (/dock/.test(n)) visual = 'dock';
  else if (/tab|segmented|nav|menu|sidebar|toolbar|stepper|rail|pagination/.test(n)) visual = 'tabs';
  else if (/ripple|click spark|click effect/.test(n)) visual = 'btn-ripple';
  else if (/liquid/.test(n)) visual = 'btn-liquid';
  else if (/magnet/.test(n)) visual = 'btn-magnet';
  else if (/button|toggle|switch|check|radio|slider|input|select|picker|upload|prompt|search|dropzone|form|poll|vote|rating|commit|trim|scrub|copy|theme/.test(n)) visual = 'btn-control';
  else if (/cursor|pointer/.test(n)) visual = 'cursor';
  else if (/globe|map/.test(n)) visual = 'globe';
  else if (/marquee|infinite|logo|carousel|gallery|poster|wall|compare|video|tweet/.test(n)) visual = 'marquee';
  else if (/terminal|code|keyboard|iphone|mac|watch|display|browser|screen|kanban/.test(n)) visual = 'mockup';
  else if (/drawer|dialog|modal|sheet|popover|panel|accordion|disclosure|tooltip|onboarding|wizard|timeline|list|sortable/.test(n)) visual = 'drawer';

  // Auto Chinese summary when not manually provided
  const zhTemplates = {
    orb: 'AI 流体旋转光球与状态反馈动效',
    voice: '声波脉冲与语音能量视觉反馈',
    bot: '灵动智能体头像与状态表情交互',
    gooey: '液态粘滞融合与果冻弹性变形特效',
    metal: '拉丝液态金属与光标镜面高光材质',
    aurora: '柔和流动的多层极光渐变氛围背景',
    beams: '空间几何光束与动态射线穿越特效',
    stars: '星尘粒子场与灵动微光闪烁背景',
    waves: '流体波纹、螺旋曲线与动态丝线背景',
    radar: '同心扫描雷达与轨道几何动态视觉',
    'grid-mosaic': '交互点阵、几何网格或像素马赛克特效',
    'text-scramble': '字符解密扰动与故障风动态文字',
    'text-shimmer': '细腻流光扫掠与渐变高光文字效果',
    'text-type': '打字机逐字生成与流式文本提示',
    'text-flip': '词组翻转轮换与机械翻页牌动效',
    'text-blur': '景深模糊聚焦或荧光标亮文字动效',
    'text-split': '逐字错峰入场与动态排版文字特效',
    'text-circle': '环形路径旋转排版文字徽章',
    counter: '物理缓动滚动数字计数器与指标进度',
    'border-beam': '沿圆角边框持续巡航的发光光束',
    'card-3d': '随鼠标响应的三维透视倾斜立体卡片',
    'card-spotlight': '指针跟随径向聚光灯照亮的交互卡片',
    'card-texture': '双层凹槽纸感纹理或液态玻璃材质容器',
    'card-shift': '悬停位移展开、堆叠切换或聚焦卡片',
    island: '弹簧形变灵动岛胶囊或悬浮通知栏',
    dock: 'macOS 风格光标临近放大停靠导航栏',
    tabs: '弹性滑块指示器与方向感知切换导航',
    'btn-ripple': '点击落点向外扩散水波涟漪的触感按钮',
    'btn-liquid': '悬停液态涌流填充反转色彩按钮',
    'btn-magnet': '靠近光标产生微距磁力吸附的交互按钮',
    'btn-control': '自带物理微交互动画的按钮或表单控件',
    cursor: '弹性跟随指针与自定义交互光标特效',
    globe: '交互式 3D 地球或全球动态航线地图',
    marquee: '无极循环跑马灯、画廊轮播或对比视图',
    mockup: '终端、键盘、代码或苹果设备交互样机',
    drawer: '平滑高度自适应弹窗、抽屉或折叠面板',
    'ui-widget': '精致动效交互界面组件'
  };

  return { group, visual, zhSummary: zhTemplates[visual] || '精致前端交互动效组件' };
}

// Curated starter recommendations (flagship iconic components across all 6 libraries)
const RECOMMENDED_SLUGS = new Set([
  // React Bits
  'rb:aurora','rb:silk','rb:beams','rb:dot-grid','rb:particles','rb:split-text','rb:blur-text','rb:decrypted-text',
  'rb:shiny-text','rb:circular-text','rb:tilted-card','rb:spotlight-card','rb:magic-bento','rb:dock','rb:gooey-nav',
  'rb:magnet','rb:click-spark','rb:orb','rb:signal-orb','rb:liquid-chrome','rb:glass-surface','rb:count-up',
  // Aceternity UI
  'ac:3d-card-effect','ac:aurora-background','ac:background-beams','ac:floating-dock','ac:infinite-moving-cards',
  'ac:lamp-effect','ac:moving-border','ac:card-spotlight','ac:container-text-flip','ac:encrypted-text','ac:tracing-beam',
  'ac:liquid-glass','ac:3d-globe','ac:compare','ac:bento-grid','ac:resizable-navbar','ac:glare-card','ac:wobble-card',
  // Motion Primitives
  'mp:text-effect','mp:text-scramble','mp:text-shimmer','mp:text-morph','mp:sliding-number','mp:border-trail',
  'mp:glow-effect','mp:magnetic','mp:morphing-dialog','mp:dock','mp:spotlight','mp:tilt','mp:toolbar-dynamic','mp:scroll-progress',
  // Cult UI
  'cu:dynamic-island','cu:direction-aware-tabs','cu:family-drawer','cu:texture-card','cu:shift-card','cu:cutout-card',
  'cu:prompt-composer','cu:halo-button','cu:border-beam-card','cu:macos-dock','cu:hero-liquid-metal','cu:fluted-glass',
  // Animate UI
  'au:ripple-button','au:liquid-button','au:flip-button','au:copy-button','au:tabs','au:stars-background','au:fireworks-background',
  'au:gravity-stars-background','au:counting-number','au:highlight-text','au:typing-text','au:dialog','au:drawer','au:cursor',
  // Libraries.dev (all 9 packages!)
  'ld:border-beam','ld:thinking-orbs','ld:bot-avatars','ld:liquid-gooey','ld:voice-glow','ld:voice-ring','ld:metal-fx','ld:img-fx','ld:distortion-waves'
]);

const items = [];

for (const [name, cat] of RB_RAW) {
  const slug = slugify(name);
  const catPath = cat === 'Text Animations' ? 'text-animations' : cat.toLowerCase();
  const c = classifyComponent(name, cat, 'react-bits');
  const id = `rb:${slug}`;
  items.push({
    id,
    library: 'react-bits',
    name,
    origCategory: cat,
    group: c.group,
    visual: c.visual,
    summary: c.zhSummary,
    url: `https://reactbits.dev/${catPath}/${slug}`,
    recommended: RECOMMENDED_SLUGS.has(id)
  });
}

for (const [name, cat, slug, summary] of AC_RAW) {
  const c = classifyComponent(name, cat, 'aceternity');
  const id = `ac:${slug}`;
  items.push({
    id,
    library: 'aceternity',
    name,
    origCategory: cat,
    group: c.group,
    visual: c.visual,
    summary,
    url: `https://ui.aceternity.com/components/${slug}`,
    recommended: RECOMMENDED_SLUGS.has(id)
  });
}

for (const [name, cat, summary] of MP_RAW) {
  const slug = slugify(name);
  const c = classifyComponent(name, cat, 'motion-primitives');
  const id = `mp:${slug}`;
  items.push({
    id,
    library: 'motion-primitives',
    name,
    origCategory: cat,
    group: c.group,
    visual: c.visual,
    summary,
    url: `https://motion-primitives.com/docs/${slug}`,
    recommended: RECOMMENDED_SLUGS.has(id)
  });
}

for (const [name, cat] of CU_RAW) {
  const slug = slugify(name);
  const c = classifyComponent(name, cat, 'cult-ui');
  const id = `cu:${slug}`;
  items.push({
    id,
    library: 'cult-ui',
    name,
    origCategory: cat,
    group: c.group,
    visual: c.visual,
    summary: c.zhSummary,
    url: `https://www.cult-ui.com/docs/components/${slug}`,
    recommended: RECOMMENDED_SLUGS.has(id)
  });
}

for (const [name, cat] of AU_RAW) {
  const slug = slugify(name);
  const c = classifyComponent(name, cat, 'animate-ui');
  const id = `au:${slug}`;
  const docPath = cat === 'Backgrounds' ? `backgrounds/${slug.replace(/-background$/, '')}` : 'docs';
  items.push({
    id,
    library: 'animate-ui',
    name,
    origCategory: cat,
    group: c.group,
    visual: c.visual,
    summary: c.zhSummary,
    url: `https://animate-ui.com/${docPath === 'docs' ? 'docs' : 'docs/' + docPath}`,
    recommended: RECOMMENDED_SLUGS.has(id)
  });
}

for (const [name, cat, slug, url, summary] of LD_RAW) {
  const c = classifyComponent(name, cat, 'libraries-dev');
  const id = `ld:${slug}`;
  items.push({
    id,
    library: 'libraries-dev',
    name,
    origCategory: cat,
    group: c.group,
    visual: c.visual,
    summary,
    url,
    recommended: RECOMMENDED_SLUGS.has(id)
  });
}

const GROUPS = {
  background: '氛围背景与着色器',
  typography: '文字与数字动效',
  card: '卡片与材质容器',
  navigation: '导航、标签与停靠',
  'button-form': '按钮与表单控件',
  'ai-agent': 'AI 光球与智能体',
  'cursor-micro': '微交互与光标特效',
  'gallery-media': '画廊、3D 与样机',
  'overlay-feedback': '弹窗、抽屉与反馈'
};

const catalog = {
  version: '3.0.0',
  fetchedAt: '2026-12-22',
  total: items.length,
  libraries: LIBRARIES,
  groups: GROUPS,
  items
};

fs.writeFileSync(OUT_PATH, JSON.stringify(catalog, null, 2) + '\n', 'utf8');

// Print summary counts
const byLib = {};
for (const it of items) byLib[it.library] = (byLib[it.library] || 0) + 1;
console.log('Built docs/catalog-all.json:', { total: items.length, recommended: items.filter((x) => x.recommended).length, byLib });
