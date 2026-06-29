import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

interface RoleSwitcherProps {
  currentRole: 'consumer' | 'trader';
}

export function RoleSwitcher({ currentRole }: RoleSwitcherProps) {
  const navigate = useNavigate();

  const handleRoleChange = (role: 'consumer' | 'trader') => {
    if (role === currentRole) return;
    localStorage.setItem('user_role', role);
    if (role === 'trader') {
      navigate('/dashboard');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="flex bg-white/[0.05] p-1 rounded-full border border-white/10 relative">
      <button
        onClick={() => handleRoleChange('consumer')}
        className={`relative z-10 px-4 py-1.5 text-sm font-medium transition-colors duration-300 ${
          currentRole === 'consumer' ? 'text-white' : 'text-white/50 hover:text-white/80'
        }`}
      >
        وضع المستهلك
      </button>
      <button
        onClick={() => handleRoleChange('trader')}
        className={`relative z-10 px-4 py-1.5 text-sm font-medium transition-colors duration-300 ${
          currentRole === 'trader' ? 'text-white' : 'text-white/50 hover:text-white/80'
        }`}
      >
        لوحة التاجر
      </button>

      <motion.div
        layoutId="role-switcher-bg"
        className="absolute top-1 bottom-1 w-[50%] bg-[#00d2ff]/20 border border-[#00d2ff]/40 rounded-full shadow-[0_0_15px_rgba(0,210,255,0.2)]"
        initial={false}
        animate={{
          left: currentRole === 'consumer' ? '0.25rem' : 'auto',
          right: currentRole === 'trader' ? '0.25rem' : 'auto',
          width: 'calc(50% - 0.25rem)',
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      />
    </div>
  );
}
