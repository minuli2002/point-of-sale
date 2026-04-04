import React from "react";
import { ShoppingCart } from "lucide-react";

const Logo = ({ size = "md" }) => {
  const sizes = {
    sm: { icon: 18, text: "text-lg" },
    md: { icon: 24, text: "text-2xl" },
    lg: { icon: 32, text: "text-3xl" },
  };
  const s = sizes[size] || sizes.md;
  return (
    <div className="flex items-center gap-2">
      <div className="bg-teal-600 rounded-full p-1.5 flex items-center justify-center">
        <ShoppingCart size={s.icon} color="white" />
      </div>
      <span className={`font-bold ${s.text} text-teal-700`}>
        Green<span className="text-purple-DEFAULT" style={{ color: "#da8ee7" }}>Cart</span>
      </span>
    </div>
  );
};

export default Logo;