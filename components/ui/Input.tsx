import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  containerClassName?: string;
}

export const Input: React.FC<InputProps> = ({ label, containerClassName = '', className = '', ...props }) => {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide ml-1">{label}</label>}
      <input
        className={`
          w-full px-4 py-3 rounded-xl bg-nixtio-lightGray/50 border-2 border-transparent 
          focus:border-nixtio-black/10 focus:bg-white transition-all duration-200 outline-none
          placeholder:text-gray-400 text-nixtio-black
          ${className}
        `}
        {...props}
      />
    </div>
  );
};

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }> = ({ label, className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide ml-1">{label}</label>}
      <textarea
        className={`
          w-full px-4 py-3 rounded-xl bg-nixtio-lightGray/50 border-2 border-transparent 
          focus:border-nixtio-black/10 focus:bg-white transition-all duration-200 outline-none
          placeholder:text-gray-400 text-nixtio-black min-h-[100px] resize-none
          ${className}
        `}
        {...props}
      />
    </div>
  );
};