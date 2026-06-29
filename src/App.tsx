import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Paperclip, Plus, Save, X, Trash2, ChevronDown, ChevronUp, Pencil } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { get, set } from 'idb-keyval';

interface Character {
  id: string;
  name: string;
  reputation: string;
  age: string;
  height: string;
  origin: string;
  traits: string;
  quote: string;
  authorComment: string;
  secret: string;
  photoUrl: string;
  folderColor: string;
  affiliation: string;
  photoCaption?: string;
}

interface GenericDoc {
  id: string;
  title: string;
  content: string;
  folderColor: string;
  secret?: string;
  indexText?: string;
}

function SafePortal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return null;
  return createPortal(children, document.body);
}

function GenericDocProfile({ doc, onDelete, onEdit, sectionTitle, isAdmin }: { doc: GenericDoc, onDelete: (id: string) => void, onEdit: (id: string) => void, sectionTitle: string, isAdmin: boolean }) {
  return (
    <div className="relative w-full py-2 px-1 md:px-4 flex flex-col h-full">
      {isAdmin && (
        <div className="absolute -top-4 right-0 flex gap-3 z-20">
          <button onClick={() => onEdit(doc.id)} className="text-stone-300 hover:text-blue-700 transition-colors" title='Edit Document'>
            <Pencil size={20} />
          </button>
          <button onClick={() => onDelete(doc.id)} className="text-stone-300 hover:text-red-700 transition-colors" title='Delete Document'>
            <Trash2 size={20} />
          </button>
        </div>
      )}
      
      <h2 className="font-gowun text-2xl md:text-3xl font-bold mb-6 pb-4 border-b border-stone-300">{sectionTitle}: {doc.title}</h2>
      
      <div className="bg-stone-50 border border-stone-200 p-6 md:p-8 shadow-sm flex-1 mb-4 overflow-y-auto w-full">
        <p className="w-full h-full bg-transparent font-gowun text-base md:text-lg text-stone-800 leading-loose whitespace-pre-wrap break-words">
          {doc.content || "내용이 없습니다."}
        </p>
      </div>
      
      {doc.secret && (
        <div className="mt-auto shrink-0 pt-2">
            <SecretFolder secret={doc.secret} />
        </div>
      )}
    </div>
  );
}

function AddGenericDocForm({ onSave, onCancel, showCancel, initialData, sectionTitle }: { onSave: (doc: GenericDoc) => void, onCancel: () => void, showCancel: boolean, initialData?: GenericDoc | null, sectionTitle: string }) {
  const [formData, setFormData] = useState<Partial<GenericDoc>>(initialData || { folderColor: "0" });
  const [showSecretInput, setShowSecretInput] = useState(!!initialData?.secret);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return alert("제목을 입력하세요.");
    
    onSave({
      id: initialData?.id || Date.now().toString(),
      title: formData.title || "",
      content: formData.content || "",
      folderColor: formData.folderColor || "0",
      secret: showSecretInput ? formData.secret || "" : "",
      indexText: formData.indexText || ""
    });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full py-2 px-1 md:px-4 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8 border-b border-stone-300 pb-4">
        <h2 className="font-gowun text-2xl md:text-3xl font-bold text-stone-900">{initialData ? `${sectionTitle} 수정` : `새 ${sectionTitle} 파일 추가`}</h2>
        <div className="flex gap-4">
          {showCancel && (
            <button type="button" onClick={onCancel} className="text-stone-500 hover:text-stone-800 transition-colors font-sans text-xs tracking-widest uppercase font-bold flex items-center gap-2">
              <X size={16} /> Cancel
            </button>
          )}
          <button type="submit" className="text-stone-900 hover:text-blue-800 transition-colors font-sans text-xs tracking-widest uppercase font-bold flex items-center gap-2">
            <Save size={16} /> Save Record
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-6 flex-1 max-h-full overflow-y-auto pr-2 pb-10">
        {sectionTitle === '세계관 배경' && (
          <div>
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Index Tab Text (Max 4 chars ideally)</label>
            <input name="indexText" value={formData.indexText || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors font-gowun text-xl md:text-2xl" placeholder="인덱스에 표시될 텍스트 (예: 배경)" />
          </div>
        )}
        <div>
          <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Title</label>
          <input name="title" value={formData.title || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors font-gowun text-xl md:text-2xl" placeholder="분류 제목 입력" />
        </div>
        
        <div className="flex-1 flex flex-col min-h-[300px]">
          <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Content</label>
          <textarea name="content" value={formData.content || ''} onChange={handleChange} className="w-full flex-1 bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors resize-none leading-loose font-gowun text-sm md:text-base" placeholder="상세 내용 입력..." />
        </div>

        <div className="pt-4 border-t border-stone-200">
           <div className="flex items-center justify-between mb-2">
             <label className="block text-stone-500 font-sans text-xs font-bold tracking-widest uppercase mb-0">Classified Secret</label>
             <button 
                type="button" 
                onClick={() => setShowSecretInput(!showSecretInput)}
                className="text-stone-400 hover:text-stone-800 transition-colors text-xs font-bold uppercase tracking-widest flex items-center gap-1 cursor-pointer"
             >
                {showSecretInput ? "Remove Secret" : "+ Add Secret"}
             </button>
           </div>
           
           <AnimatePresence>
             {showSecretInput && (
               <motion.div
                 initial={{ height: 0, opacity: 0 }}
                 animate={{ height: 'auto', opacity: 1 }}
                 exit={{ height: 0, opacity: 0 }}
                 className="overflow-hidden mb-4"
               >
                 <textarea name="secret" value={formData.secret || ''} onChange={handleChange} className="w-full mt-2 bg-stone-100 border border-stone-400 px-4 py-3 outline-none focus:border-red-800 transition-colors h-28 resize-none font-typewriter" placeholder="숨겨둘 비밀문서의 내용을 입력하세요." />
               </motion.div>
             )}
           </AnimatePresence>
        </div>

        <div className="pt-4 border-t border-stone-200">
          <label className="block text-stone-500 font-sans text-xs font-bold mb-4 tracking-widest uppercase">Folder Color</label>
          <div className="flex flex-wrap gap-6">
            {FOLDER_COLORS.map((color, idx) => (
              <label key={idx} className="cursor-pointer flex items-center gap-3">
                <input type="radio" name="folderColor" value={idx.toString()} onChange={handleChange} className="sr-only" defaultChecked={formData.folderColor === idx.toString()} />
                <div className={`w-8 h-8 rounded-sm border ${formData.folderColor === idx.toString() ? 'border-stone-800 ring-2 ring-stone-400' : 'border-stone-400'} ${color.tab} shadow-sm transition-transform hover:scale-105`}></div>
                <span className="text-xs md:text-sm text-stone-600 uppercase font-sans tracking-wider">{color.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}

const STORAGE_KEY = 'LOBSERVATEUR_V5';

const FOLDER_COLORS = [
  { bg: 'bg-[#FDFBF7]', tab: 'bg-[#f4f0e6]', border: 'border-[#e2dbce]', text: 'text-stone-900', label: 'Ivory' },
  { bg: 'bg-[#FAFAFA]', tab: 'bg-[#e5e5e5]', border: 'border-[#d4d4d4]', text: 'text-stone-900', label: 'Pearl' },
  { bg: 'bg-[#F4F5F0]', tab: 'bg-[#e3e6d8]', border: 'border-[#d1d6c4]', text: 'text-stone-900', label: 'Sage' },
  { bg: 'bg-[#F2F5F8]', tab: 'bg-[#dbe2e8]', border: 'border-[#c6d0d9]', text: 'text-stone-900', label: 'Ice' },
  { bg: 'bg-[#FCF8F8]', tab: 'bg-[#efe3e3]', border: 'border-[#e0cccc]', text: 'text-stone-900', label: 'Rose' },
];

function Cover({ onSelect, onAdminLogin }: { onSelect: (mode: 'world' | 'families' | 'characters' | 'intlCharacters') => void; onAdminLogin: () => void; key?: string }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10 bg-transparent overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
    >
      <div className="absolute inset-0 bg-[#f4f1eb] pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 1 }}
        className="w-full max-w-5xl relative z-10 flex h-[92vh] mx-auto px-1 sm:px-4 md:px-8"
      >
        {/* Invisible Left spacer to perfectly center the main box against the right tabs */}
        <div className="w-12 md:w-16 shrink-0 hidden sm:block pointer-events-none"></div>

        <div className="flex-1 bg-[#FDFBF7] border border-stone-300 rounded-l-md sm:rounded-l-[12px] rounded-br-md shadow-[5px_20px_50px_rgba(0,0,0,0.1)] relative z-20 overflow-hidden flex flex-col justify-center items-center transition-colors duration-500">
          <div className="w-full px-4 md:px-16 flex flex-col items-center relative z-40">
            <div className="border border-stone-400 text-stone-500 px-6 md:px-12 py-2 md:py-4 mb-4 md:mb-8 tracking-widest text-[10px] md:text-sm uppercase bg-[#FDFBF7]">
              Archives de L'Académie
            </div>

            <h1 
              className="font-editorial text-2xl sm:text-3xl md:text-5xl lg:text-6xl text-stone-900 border-y sm:border-y-2 border-stone-300 py-8 md:py-12 mb-8 md:mb-12 w-full text-center uppercase tracking-[0.2em] md:tracking-[0.25em] drop-shadow-sm font-medium cursor-pointer relative z-[100] pointer-events-auto"
              onClick={(e) => {
                e.stopPropagation();
                onAdminLogin();
              }}
              title="관리자 로그인"
            >
              L'Observateur
            </h1>
            
            <div className="border border-[#6b1e1e] md:border-2 text-[#6b1e1e] p-1.5 md:p-2 mb-8 md:mb-12 transform -rotate-3 opacity-90 mix-blend-multiply flex flex-col items-center">
               <div className="border border-[#6b1e1e] md:border-2 px-10 md:px-16 py-4 md:py-6 flex flex-col items-center">
                 <h2 className="font-sans font-bold text-lg md:text-2xl lg:text-3xl tracking-[0.4em] uppercase">Confidential</h2>
                 <span className="font-editorial italic text-[10px] md:text-sm lg:text-base mt-2 tracking-[0.2em]">Authorized Eyes Only</span>
               </div>
            </div>

            <div className="flex flex-col gap-3 md:gap-4 w-full max-w-[280px] md:max-w-[400px] mb-8 md:mb-12">
              <motion.button
                onClick={() => onSelect('world')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex justify-between items-center font-typewriter text-stone-700 hover:bg-[#6b1e1e] hover:text-[#FDFBF7] border border-stone-400 hover:border-[#6b1e1e] px-6 md:px-8 py-3 md:py-4 text-[13px] md:text-lg lg:text-xl tracking-widest transition-all duration-300 outline-none bg-white shadow-sm group"
              >
                <span className="font-gowun font-bold">세계관 배경</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity font-sans">&rarr;</span>
              </motion.button>
              <motion.button
                onClick={() => onSelect('families')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex justify-between items-center font-typewriter text-stone-700 hover:bg-[#6b1e1e] hover:text-[#FDFBF7] border border-stone-400 hover:border-[#6b1e1e] px-6 md:px-8 py-3 md:py-4 text-[13px] md:text-lg lg:text-xl tracking-widest transition-all duration-300 outline-none bg-white shadow-sm group"
              >
                <span className="font-gowun font-bold">주요 재벌가</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity font-sans">&rarr;</span>
              </motion.button>
            </div>

            <div className="flex flex-col md:flex-row gap-3 w-full max-w-[280px] md:max-w-[460px]">
              <motion.button
                onClick={() => onSelect('characters')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 flex justify-between items-center font-typewriter text-stone-700 hover:bg-[#6b1e1e] hover:text-[#FDFBF7] border border-stone-400 hover:border-[#6b1e1e] px-4 md:px-5 py-3 md:py-4 text-[13px] md:text-base lg:text-lg tracking-widest transition-all duration-300 outline-none bg-white shadow-sm group"
              >
                <span className="font-gowun font-bold">재학생 파일</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity font-sans">&rarr;</span>
              </motion.button>
              <motion.button
                onClick={() => onSelect('intlCharacters')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 flex justify-between items-center font-typewriter text-stone-700 hover:bg-[#6b1e1e] hover:text-[#FDFBF7] border border-stone-400 hover:border-[#6b1e1e] px-4 md:px-5 py-3 md:py-4 text-[13px] md:text-base lg:text-lg tracking-widest transition-all duration-300 outline-none bg-white shadow-sm group"
              >
                <span className="font-gowun font-bold">유학생 파일</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity font-sans">&rarr;</span>
              </motion.button>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-4 md:gap-6 w-full max-w-[280px] md:max-w-[400px] relative z-40">
          </div>
        </div>

        {/* Right side tab mimicking the real tabs */}
        <div className="flex flex-col gap-[4px] w-12 md:w-16 pt-8 relative z-10 -ml-[1px]">
          <div className="w-12 md:w-16 h-24 md:h-32 bg-[#FDFBF7] rounded-r-[12px] border border-stone-300 border-l-0 relative"></div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function SecretFolder({ secret }: { secret: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full mt-6 mb-4 relative z-10">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-stone-900 text-stone-200 border-2 border-stone-900 p-3 flex items-center justify-between z-10 transition-colors hover:bg-stone-800 rounded-sm outline-none shadow-sm"
      >
        <div className="flex items-center gap-2 font-typewriter text-sm md:text-base tracking-widest font-bold">
          [CLASSIFIED SECRET] 비밀 열람 (스포일러 주의)
        </div>
        {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden bg-[#1c1c1c] border-x-2 border-b-2 border-stone-900 shadow-inner relative"
          >
            {/* Security color bar */}
            <div className="w-full h-1.5 bg-red-800/80"></div>

            <div className="pt-4 pb-6 px-6 md:pt-5 md:pb-8 md:px-8 relative">
              {/* Background texture class just for depth */}
              <div className="absolute inset-0 opacity-[0.02] bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,#fff_2px,#fff_4px)] pointer-events-none"></div>
              
              <div className="font-typewriter text-red-500/10 border-4 border-red-500/10 p-2 md:p-4 text-4xl md:text-6xl absolute bottom-6 right-6 transform -rotate-6 select-none pointer-events-none font-bold mix-blend-screen flex flex-col items-center">
                <span>CLASSIFIED</span>
              </div>
              
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-700/80 pb-2 mb-4 gap-2">
                <span className="font-typewriter text-red-500 text-xs md:text-sm tracking-[0.3em] font-bold uppercase">Decrypted Payload</span>
                <span className="font-mono text-stone-500 text-[10px] md:text-xs">CLEARANCE: OMEGA // EYES ONLY</span>
              </div>

              <p className="relative z-10 whitespace-pre-wrap font-sans font-bold text-[15px] md:text-[18px] text-[#e8e4db] tracking-[0.03em] leading-[2.1]">
                {secret}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CharacterProfile({ char, onDelete, onEdit, isAdmin }: { char: Character, onDelete: (id: string) => void, onEdit: (id: string) => void, isAdmin: boolean }) {
  const [isImageEnlarged, setIsImageEnlarged] = useState(false);

  return (
    <div className="relative w-full py-2 px-1 md:px-4">
      {isAdmin && (
        <div className="absolute -top-4 right-0 flex gap-3 z-20">
          <button onClick={() => onEdit(char.id)} className="text-stone-300 hover:text-blue-700 transition-colors" title='Edit Profile'>
            <Pencil size={20} />
          </button>
          <button onClick={() => onDelete(char.id)} className="text-stone-300 hover:text-red-700 transition-colors" title='Delete Profile'>
            <Trash2 size={20} />
          </button>
        </div>
      )}
      
      <div className="flex flex-col gap-10">
        
        {/* Top: Photo & Info Grid */}
        <div className="flex flex-row gap-4 md:gap-8 items-stretch">
          
          {/* Left Column */}
          <div className="w-[100px] sm:w-[140px] md:w-[250px] shrink-0 md:-ml-4 flex flex-col mt-0">
             {/* Photo (Polaroid style) */}
             <div className="bg-white p-2 md:p-4 pb-2 md:pb-5 border border-stone-200 shadow-xl transform -rotate-1 relative mb-4">
               <div className="absolute -top-3 md:-top-4 left-1/2 -translate-x-1/2 z-20 opacity-90 scale-75 md:scale-100">
                 <Paperclip size={36} className="text-stone-400 transform -rotate-12" />
               </div>
               <div 
                 className={`w-full aspect-[3/4] bg-stone-100 overflow-hidden border border-stone-200 flex justify-center items-center ${char.photoUrl ? 'cursor-zoom-in' : ''}`}
                 onClick={() => char.photoUrl && setIsImageEnlarged(true)}
               >
                  {char.photoUrl ? (
                     <img src={char.photoUrl} alt="Subject" className="w-full h-full object-cover grayscale-[0.2] contrast-105" />
                  ) : (
                     <p className="font-editorial italic text-[8px] sm:text-[10px] md:text-sm text-stone-400">No Image Attached</p>
                  )}
               </div>
               <p className="text-center mt-2.5 md:mt-4 font-caveat text-[14px] sm:text-[18px] md:text-[30px] font-semibold text-stone-700 leading-tight break-words px-1">{char.photoCaption || char.id}</p>
             </div>
             
             {/* Affiliation / Club */}
             <div className="flex flex-col border-t border-b border-stone-200 pt-2 pb-1 md:pt-3 md:pb-2 mt-auto h-[68px] sm:h-[76px] md:h-[110px]">
                 <span className="tracking-widest text-stone-400 font-sans text-[11px] md:text-sm uppercase font-bold shrink-0 leading-none mb-2 md:mb-4">AFFILIATION</span>
                 <div className="font-handwriting text-[18px] sm:text-[22px] md:text-[30px] leading-[1] md:leading-[1] whitespace-pre-wrap line-clamp-2">{char.affiliation || "-"}</div>
             </div>
          </div>

          {/* Right: Info Box */}
          <div className="flex-1 min-w-0 w-full relative mt-0 flex flex-col">
            <h2 className="font-gowun text-3xl sm:text-4xl md:text-6xl font-bold text-stone-900 pb-1 mb-1 md:mb-2 tracking-normal leading-none capitalize break-keep">
              {char.name}
            </h2>
            <div className="w-10 md:w-16 h-[2px] bg-[#6b1e1e] mb-2 md:mb-4 shrink-0"></div>
            
            {char.reputation && (
              <div className="mb-2 md:mb-6 font-handwriting text-stone-600 text-[24px] sm:text-[28px] md:text-[40px] leading-tight flex-shrink-0">
                "{char.reputation}"
              </div>
            )}

            <div className="flex flex-col gap-0 text-stone-800 flex-1">
              <div className="flex flex-col border-b border-stone-200 pt-2 md:pt-3 pb-1 md:pb-2">
                <span className="tracking-widest text-stone-400 font-sans text-[11px] md:text-sm uppercase font-bold leading-none mb-3 md:mb-4">AGE / BIRTHDAY</span>
                <span className="font-handwriting text-[18px] sm:text-[22px] md:text-[30px] leading-none">{char.age || "-"}</span>
              </div>
              <div className="flex flex-col border-b border-stone-200 pt-2 md:pt-3 pb-1 md:pb-2">
                <span className="tracking-widest text-stone-400 font-sans text-[11px] md:text-sm uppercase font-bold leading-none mb-3 md:mb-4">HEIGHT</span>
                <span className="font-handwriting text-[18px] sm:text-[22px] md:text-[30px] leading-none">{char.height || "-"}</span>
              </div>
              <div className="flex flex-col border-b border-stone-200 pt-2 md:pt-3 pb-1 md:pb-2">
                <span className="tracking-widest text-stone-400 font-sans text-[11px] md:text-sm uppercase font-bold leading-none mb-3 md:mb-4">ORIGIN</span>
                <span className="font-handwriting text-[18px] sm:text-[22px] md:text-[30px] leading-none">{char.origin || "-"}</span>
              </div>
              <div className="flex flex-col border-t border-b border-stone-200 pt-2 pb-1 md:pt-3 md:pb-2 mt-auto h-[68px] sm:h-[76px] md:h-[110px]">
                <span className="tracking-widest text-stone-400 font-sans text-[11px] md:text-sm uppercase font-bold leading-none mb-2 md:mb-4 shrink-0">TRAITS</span>
                <span className="font-handwriting text-[18px] sm:text-[22px] md:text-[30px] leading-[1] md:leading-[1] break-keep line-clamp-2 whitespace-pre-wrap">{char.traits || "-"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle: Quotes and Post-it */}
        <div className="relative mt-4 w-full">
           {/* Reported Quote */}
           <div className="bg-white border border-stone-300 shadow-sm p-6 md:p-8 pt-8 relative w-full mb-4">
               <span className="absolute -top-3 left-6 bg-white px-3 py-1 text-xs md:text-sm font-bold font-sans tracking-widest border border-stone-300 text-stone-500 block shadow-sm uppercase">
                 Reported Quote
               </span>
               <p className="font-handwriting text-stone-800 text-3xl md:text-4xl leading-relaxed whitespace-pre-wrap px-2 md:px-4 py-2">
                 "{char.quote}"
               </p>
           </div>
           
           {/* Author Comment (Post-it note overlaid) */}
           {char.authorComment && (
             <div className="w-full flex justify-end md:-mt-10 z-20 relative pointer-events-none">
               <div className="bg-[#fef08a] p-4 md:p-6 shadow-xl transform rotate-2 w-[95%] md:w-[70%] border border-yellow-500 relative pointer-events-auto">
                   <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 md:w-12 h-6 md:h-8 bg-white/50 transform -rotate-3 shadow-sm border border-black/5"></div>
                   <p className="font-handwriting text-stone-900 text-[25px] md:text-[29px] leading-snug whitespace-pre-wrap px-2 md:px-4 py-2">
                     {char.authorComment}
                   </p>
               </div>
             </div>
           )}
        </div>

        {/* Bottom Section: Secret Accordion */}
        <div className="w-full mt-0 md:-mt-6 relative z-10">
            <SecretFolder secret={char.secret} />
        </div>

      </div>

      <SafePortal>
        <AnimatePresence>
          {isImageEnlarged && char.photoUrl && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsImageEnlarged(false)}
              className="fixed inset-0 bg-stone-950/95 backdrop-blur-md z-[9999] flex items-center justify-center p-4 md:p-10 cursor-zoom-out pointer-events-auto"
            >
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                className="relative max-w-5xl max-h-[90vh] flex flex-col items-center justify-center p-4 bg-white shadow-2xl transform -rotate-1"
                onClick={(e) => e.stopPropagation()}
              >
                <img src={char.photoUrl} alt="Subject Enlarged" className="max-w-full max-h-[75vh] object-contain grayscale-[0.2] contrast-105" />
                {char.photoCaption && (
                   <p className="text-center mt-3 font-caveat text-2xl md:text-3xl text-stone-700 font-semibold">{char.photoCaption || char.id}</p>
                )}
                <button 
                  className="absolute -top-4 -right-4 bg-red-800 text-white p-2 rounded-full hover:bg-red-900 transition-colors shadow-lg cursor-pointer"
                  onClick={() => setIsImageEnlarged(false)}
                >
                  <X size={24} />
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </SafePortal>
    </div>
  );
}

function AddCharacterForm({ onSave, onCancel, showCancel, initialData }: { onSave: (char: Character) => void, onCancel: () => void, showCancel: boolean, initialData?: Character | null }) {
  const [formData, setFormData] = useState<Partial<Character>>(initialData || { folderColor: "0" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        alert("이미지 파일이 너무 큽니다. 20MB 이하의 이미지를 선택해주세요.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return alert("Please enter the subject's name.");
    
    onSave({
      id: initialData?.id || Date.now().toString(),
      name: formData.name || "",
      reputation: formData.reputation || "",
      age: formData.age || "",
      height: formData.height || "",
      origin: formData.origin || "",
      traits: formData.traits || "",
      quote: formData.quote || "",
      authorComment: formData.authorComment || "",
      secret: formData.secret || "",
      photoUrl: formData.photoUrl || "",
      folderColor: formData.folderColor || "0",
      affiliation: formData.affiliation || "",
      photoCaption: formData.photoCaption || ""
    });
  };

  return (
    <div className="bg-white shadow-sm border border-stone-400 w-full p-5 md:p-10 relative">
      <div className="flex justify-between items-center mb-6 border-b-2 border-stone-800 pb-4">
        <h2 className="font-editorial text-xl md:text-2xl font-bold text-stone-900 tracking-tight">
          {initialData ? "UPDATE DOSSIER" : "ADD NEW DOSSIER"}
        </h2>
        {showCancel && (
          <button type="button" onClick={onCancel} className="text-stone-400 hover:text-stone-800 transition-colors">
            <X size={24} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="font-editorial text-sm md:text-base space-y-4 md:space-y-6 text-stone-800">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Subject Name *</label>
            <input name="name" required value={formData.name || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors" placeholder="e.g. 세레나 반더우드슨" />
          </div>
          <div>
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Reputation / Alias</label>
            <input name="reputation" value={formData.reputation || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors" placeholder="e.g. 돌아온 잇걸" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Affiliation / Club</label>
            <textarea name="affiliation" value={formData.affiliation || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors h-24 resize-none" placeholder="e.g. 학생회 / 승마부" />
          </div>
          <div>
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Age / Birthday</label>
            <input name="age" value={formData.age || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors" placeholder="e.g. 17 / Oct 31" />
          </div>
          <div>
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Height</label>
            <input name="height" value={formData.height || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors" placeholder="e.g. 170cm" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Origin</label>
            <input name="origin" value={formData.origin || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors" placeholder="e.g. 미국 뉴욕" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Notable Traits</label>
            <textarea name="traits" value={formData.traits || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors h-20 resize-none" placeholder="e.g. 오만함, 뛰어난 관찰력" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Reported Quote</label>
            <textarea name="quote" value={formData.quote || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors h-24 resize-none italic" placeholder='"내가 누구냐고? 그건 절대 안 알려주지."' />
          </div>
          <div className="md:col-span-2">
            <label className="block text-yellow-600 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Author's Comment (Post-it)</label>
            <textarea name="authorComment" value={formData.authorComment || ''} onChange={handleChange} className="w-full bg-yellow-50 border border-yellow-300 px-4 py-3 outline-none focus:border-yellow-500 transition-colors h-24 resize-none font-handwriting text-xl md:text-2xl" placeholder="짜증나게 다 가진 애. 약점을 찾아야 함." />
          </div>
          <div className="md:col-span-2">
            <label className="block text-red-800 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Classified Secret</label>
            <textarea name="secret" value={formData.secret || ''} onChange={handleChange} className="w-full bg-stone-100 border border-stone-400 px-4 py-3 outline-none focus:border-red-800 transition-colors h-28 resize-none font-typewriter" placeholder="파일 최하단에 숨겨둘 진실을 입력하세요." />
          </div>
          <div className="md:col-span-2">
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Photo (Upload or URL)</label>
            <div className="flex gap-2">
              <input name="photoUrl" value={formData.photoUrl || ''} onChange={handleChange} className="flex-1 bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors" placeholder="이미지 주소 붙여넣기 또는 파일 선택" />
              <label className="flex items-center justify-center bg-stone-100 hover:bg-stone-200 border border-stone-300 px-4 cursor-pointer transition-colors text-sm font-bold uppercase tracking-widest text-stone-600">
                <Paperclip size={18} className="mr-2" />
                Upload
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
            {formData.photoUrl && formData.photoUrl.startsWith('data:image') && <p className="text-xs text-stone-400 mt-2 font-sans">✓ 업로드된 로컬 이미지</p>}
          </div>
          <div className="md:col-span-2">
            <label className="block text-stone-500 font-sans text-xs font-bold mb-2 tracking-widest uppercase">Photo Caption</label>
            <input name="photoCaption" value={formData.photoCaption || ''} onChange={handleChange} className="w-full bg-white border border-stone-300 px-4 py-3 outline-none focus:border-stone-800 transition-colors" placeholder="e.g. SUBJECT. 001" />
          </div>
          <div className="md:col-span-2 pt-4 border-t border-stone-200">
            <label className="block text-stone-500 font-sans text-xs font-bold mb-4 tracking-widest uppercase">Folder Color</label>
            <div className="flex flex-wrap gap-6">
              {FOLDER_COLORS.map((color, idx) => (
                <label key={idx} className="cursor-pointer flex items-center gap-3">
                  <input type="radio" name="folderColor" value={idx.toString()} onChange={handleChange} className="sr-only" defaultChecked={formData.folderColor === idx.toString()} />
                  <div className={`w-8 h-8 rounded-sm border ${formData.folderColor === idx.toString() ? 'border-stone-800 ring-2 ring-stone-400' : 'border-stone-400'} ${color.tab} shadow-sm transition-transform hover:scale-105`}></div>
                  <span className="text-xs md:text-sm text-stone-600 uppercase font-sans tracking-wider">{color.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-6 relative z-30">
          <button type="submit" className="bg-stone-900 text-stone-100 px-6 md:px-8 py-3 flex items-center gap-2 font-bold hover:bg-stone-800 transition-colors shadow-sm outline-none">
            <Save size={16} />
            {initialData ? "SAVE CHANGES" : "FILE TO DOSSIER"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  const [characters, setCharacters] = useState<Character[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) return [];
        const seenIds = new Set();
        return parsed.map((c: Character) => {
          let id = c.id;
          if (seenIds.has(id)) {
            id = id + '-' + Math.random().toString(36).substring(2, 9);
          }
          seenIds.add(id);
          return { ...c, id };
        });
      } catch (e) {
        return [];
      }
    }
    return []; // Empty start
  });

  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminError, setAdminError] = useState('');

  const handleAdminLogin = () => {
    if (isAdmin) {
       setIsAdmin(false);
       return;
    }
    setShowAdminModal(true);
    setAdminError('');
    setAdminPasswordInput('');
  };

  const submitAdminLogin = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (adminPasswordInput === '1234') {
      setIsAdmin(true);
      setShowAdminModal(false);
    } else {
      setAdminError('비밀번호가 틀렸습니다.');
    }
  };

  const [activeSection, setActiveSection] = useState<'cover' | 'world' | 'families' | 'characters' | 'intlCharacters'>('cover');
  const [activeTabId, setActiveTabId] = useState<string>('');
  const [editingCharId, setEditingCharId] = useState<string | null>(null);

  const [activeIntlTabId, setActiveIntlTabId] = useState<string>('');
  const [editingIntlCharId, setEditingIntlCharId] = useState<string | null>(null);

  const [activeWorldId, setActiveWorldId] = useState<string>('');
  const [editingWorldId, setEditingWorldId] = useState<string | null>(null);

  const [activeFamilyId, setActiveFamilyId] = useState<string>('');
  const [editingFamilyId, setEditingFamilyId] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState<{ id: string, type: 'character' | 'intlCharacter' | 'world' | 'family' } | null>(null);

  const [worlds, setWorlds] = useState<GenericDoc[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_WORLDS');
    if (saved) { try { return JSON.parse(saved); } catch (e) { return []; } }
    return [
      { id: 'w1', title: '배경 설정', content: '대한민국 경제를 움직이는 4대 재벌가문.\n표면적으로는 평화로운 공존을 유지하고 있으나, 그 이면에서는 차기 권력을 향한 암투가 벌어지고 있다.\n\n아카데미는 이들의 후계자들이 모이는 배움의 전당이자, 가장 치열한 전장이다.', folderColor: '1', secret: '', authorComment: '' }
    ];
  });
  
  const [families, setFamilies] = useState<GenericDoc[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_FAMILIES');
    if (saved) { try { return JSON.parse(saved); } catch (e) { return []; } }
    return [
       { id: 'f1', title: '현황 요약', content: '1. 태산그룹 (건설, 중공업) - 전통의 보수 영수\n2. 신영그룹 (유통, 미디어) - 신흥 권력, 트렌드 주도\n3. 해인그룹 (해운, 물류) - 막대한 현금성 자산\n4. 일성가 (정치 명문) - 권력의 뒤편에서 조종하는 가문', folderColor: '2', secret: '', authorComment: '' }
    ];
  });

  const [intlCharacters, setIntlCharacters] = useState<Character[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_INTL');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) { return []; }
    }
    return [];
  });
  
  const needToAddFirst = characters.length === 0;
  const isAdding = needToAddFirst || activeTabId === 'add-new' || editingCharId !== null;

  const needToAddFirstIntl = intlCharacters.length === 0;
  const isAddingIntl = needToAddFirstIntl || activeIntlTabId === 'add-new' || editingIntlCharId !== null;

  const needToAddFirstWorld = worlds.length === 0;
  const isAddingWorld = needToAddFirstWorld || activeWorldId === 'add-new' || editingWorldId !== null;

  const needToAddFirstFamily = families.length === 0;
  const isAddingFamily = needToAddFirstFamily || activeFamilyId === 'add-new' || editingFamilyId !== null;

  const safeSetItem = (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("Storage quota exceeded. Some data may not be saved.");
    }
    set(key, value).catch(console.warn);
  };

  const [isLoadedFromIdb, setIsLoadedFromIdb] = useState(false);

  useEffect(() => {
    const loadFromIdb = async () => {
      try {
        const charactersData = await get(STORAGE_KEY);
        if (charactersData) setCharacters(JSON.parse(charactersData));
        
        const intlData = await get(STORAGE_KEY + '_INTL');
        if (intlData) setIntlCharacters(JSON.parse(intlData));

        const worldsData = await get(STORAGE_KEY + '_WORLDS');
        if (worldsData) setWorlds(JSON.parse(worldsData));

        const familiesData = await get(STORAGE_KEY + '_FAMILIES');
        if (familiesData) setFamilies(JSON.parse(familiesData));
      } catch (e) {
        console.warn("Could not load from idb", e);
      } finally {
        setIsLoadedFromIdb(true);
      }
    };
    loadFromIdb();
  }, []);

  useEffect(() => {
    if (!isLoadedFromIdb) return;
    safeSetItem(STORAGE_KEY, JSON.stringify(characters));
    if (characters.length > 0 && activeTabId === '' && !isAdding) {
       setActiveTabId(characters[0].id);
    }
  }, [characters, activeTabId, isAdding, isLoadedFromIdb]);

  useEffect(() => {
    if (!isLoadedFromIdb) return;
    safeSetItem(STORAGE_KEY + '_INTL', JSON.stringify(intlCharacters));
    if (intlCharacters.length > 0 && activeIntlTabId === '' && !isAddingIntl) {
       setActiveIntlTabId(intlCharacters[0].id);
    }
  }, [intlCharacters, activeIntlTabId, isAddingIntl, isLoadedFromIdb]);

  useEffect(() => {
    if (!isAdmin) {
      if (activeTabId === 'add-new' && characters.length > 0) setActiveTabId(characters[0].id);
      if (activeIntlTabId === 'add-new' && intlCharacters.length > 0) setActiveIntlTabId(intlCharacters[0].id);
      if (activeWorldId === 'add-new' && worlds.length > 0) setActiveWorldId(worlds[0].id);
      if (activeFamilyId === 'add-new' && families.length > 0) setActiveFamilyId(families[0].id);
      setEditingCharId(null);
      setEditingIntlCharId(null);
      setEditingWorldId(null);
      setEditingFamilyId(null);
    }
  }, [isAdmin, activeTabId, activeIntlTabId, activeWorldId, activeFamilyId, characters, intlCharacters, worlds, families]);

  useEffect(() => {
    if (!isLoadedFromIdb) return;
    safeSetItem(STORAGE_KEY + '_WORLDS', JSON.stringify(worlds));
    if (worlds.length > 0 && activeWorldId === '' && !isAddingWorld) {
       setActiveWorldId(worlds[0].id);
    }
  }, [worlds, activeWorldId, isAddingWorld, isLoadedFromIdb]);

  useEffect(() => {
    if (!isLoadedFromIdb) return;
    safeSetItem(STORAGE_KEY + '_FAMILIES', JSON.stringify(families));
    if (families.length > 0 && activeFamilyId === '' && !isAddingFamily) {
       setActiveFamilyId(families[0].id);
    }
  }, [families, activeFamilyId, isAddingFamily, isLoadedFromIdb]);

  const activeChar = characters.find(c => c.id === activeTabId) || characters[0];
  const activeIntlChar = intlCharacters.find(c => c.id === activeIntlTabId) || intlCharacters[0];
  const activeWorld = worlds.find(w => w.id === activeWorldId) || worlds[0];
  const activeFamily = families.find(f => f.id === activeFamilyId) || families[0];

  let currentActiveColorCode = null;
  if (activeSection === 'characters') {
    currentActiveColorCode = (isAdding && !editingCharId) ? null : FOLDER_COLORS[parseInt(activeChar?.folderColor) || 0];
  } else if (activeSection === 'intlCharacters') {
    currentActiveColorCode = (isAddingIntl && !editingIntlCharId) ? null : FOLDER_COLORS[parseInt(activeIntlChar?.folderColor) || 0];
  } else if (activeSection === 'world') {
    currentActiveColorCode = (isAddingWorld && !editingWorldId) ? null : FOLDER_COLORS[parseInt(activeWorld?.folderColor) || 0];
  } else if (activeSection === 'families') {
    currentActiveColorCode = (isAddingFamily && !editingFamilyId) ? null : FOLDER_COLORS[parseInt(activeFamily?.folderColor) || 0];
  }

  const handleSaveChar = (charToSave: Character) => {
    if (editingCharId) {
       setCharacters(characters.map(c => c.id === editingCharId ? charToSave : c));
       setEditingCharId(null);
    } else {
       setCharacters([...characters, charToSave]);
    }
    setActiveTabId(charToSave.id);
  };

  const handleSaveIntlChar = (charToSave: Character) => {
    if (editingIntlCharId) {
       setIntlCharacters(intlCharacters.map(c => c.id === editingIntlCharId ? charToSave : c));
       setEditingIntlCharId(null);
    } else {
       setIntlCharacters([...intlCharacters, charToSave]);
    }
    setActiveIntlTabId(charToSave.id);
  };

  const handleSaveWorld = (docToSave: GenericDoc) => {
    if (editingWorldId) {
       setWorlds(worlds.map(w => w.id === editingWorldId ? docToSave : w));
       setEditingWorldId(null);
    } else {
       setWorlds([...worlds, docToSave]);
    }
    setActiveWorldId(docToSave.id);
  };

  const handleSaveFamily = (docToSave: GenericDoc) => {
    if (editingFamilyId) {
       setFamilies(families.map(f => f.id === editingFamilyId ? docToSave : f));
       setEditingFamilyId(null);
    } else {
       setFamilies([...families, docToSave]);
    }
    setActiveFamilyId(docToSave.id);
  };

  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    if (!isAdmin) return;
    setDraggedItemId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetId: string, listType: 'characters' | 'intlCharacters' | 'worlds' | 'families') => {
    e.preventDefault();
    if (!isAdmin || !draggedItemId || draggedItemId === targetId) return;

    if (listType === 'characters') {
      const draggedIndex = characters.findIndex(c => c.id === draggedItemId);
      const targetIndex = characters.findIndex(c => c.id === targetId);
      if (draggedIndex === -1 || targetIndex === -1) return;
      const newList = [...characters];
      const [removed] = newList.splice(draggedIndex, 1);
      newList.splice(targetIndex, 0, removed);
      setCharacters(newList);
    } else if (listType === 'intlCharacters') {
      const draggedIndex = intlCharacters.findIndex(c => c.id === draggedItemId);
      const targetIndex = intlCharacters.findIndex(c => c.id === targetId);
      if (draggedIndex === -1 || targetIndex === -1) return;
      const newList = [...intlCharacters];
      const [removed] = newList.splice(draggedIndex, 1);
      newList.splice(targetIndex, 0, removed);
      setIntlCharacters(newList);
    } else if (listType === 'worlds') {
      const draggedIndex = worlds.findIndex(c => c.id === draggedItemId);
      const targetIndex = worlds.findIndex(c => c.id === targetId);
      if (draggedIndex === -1 || targetIndex === -1) return;
      const newList = [...worlds];
      const [removed] = newList.splice(draggedIndex, 1);
      newList.splice(targetIndex, 0, removed);
      setWorlds(newList);
    } else if (listType === 'families') {
      const draggedIndex = families.findIndex(c => c.id === draggedItemId);
      const targetIndex = families.findIndex(c => c.id === targetId);
      if (draggedIndex === -1 || targetIndex === -1) return;
      const newList = [...families];
      const [removed] = newList.splice(draggedIndex, 1);
      newList.splice(targetIndex, 0, removed);
      setFamilies(newList);
    }
    setDraggedItemId(null);
  };

  const handleDelete = (id: string, type: 'character' | 'intlCharacter' | 'world' | 'family' = 'character') => {
    setConfirmDelete({ id, type });
  };

  const executeDelete = () => {
    if (!confirmDelete) return;
    const { id, type } = confirmDelete;
    if (type === 'character') {
      const filtered = characters.filter(c => c.id !== id);
      setCharacters(filtered);
      setActiveTabId(filtered.length > 0 ? filtered[0].id : 'add-new');
    } else if (type === 'intlCharacter') {
      const filtered = intlCharacters.filter(c => c.id !== id);
      setIntlCharacters(filtered);
      setActiveIntlTabId(filtered.length > 0 ? filtered[0].id : 'add-new');
    } else if (type === 'world') {
      const filtered = worlds.filter(w => w.id !== id);
      setWorlds(filtered);
      setActiveWorldId(filtered.length > 0 ? filtered[0].id : 'add-new');
    } else if (type === 'family') {
      const filtered = families.filter(f => f.id !== id);
      setFamilies(filtered);
      setActiveFamilyId(filtered.length > 0 ? filtered[0].id : 'add-new');
    }
    setConfirmDelete(null);
  };

  const [isExporting, setIsExporting] = useState(false);

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const data = {
        characters: characters,
        intlCharacters: intlCharacters,
        worlds: worlds,
        families: families,
      };
      const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'archive-data.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("데이터 내보내기 중 오류가 발생했습니다.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const data = JSON.parse(text);
        if (data.characters) setCharacters(data.characters);
        if (data.intlCharacters) setIntlCharacters(data.intlCharacters);
        if (data.worlds) setWorlds(data.worlds);
        if (data.families) setFamilies(data.families);
        alert("데이터를 성공적으로 불러왔습니다.");
      } catch (err) {
        alert("데이터 불러오기 중 오류가 발생했습니다. 올바른 형식의 백업 파일인지 확인해주세요.");
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-transparent">
      <AnimatePresence mode="wait">
        {activeSection === 'cover' ? (
          <Cover key="cover" onSelect={setActiveSection} onAdminLogin={handleAdminLogin} />
        ) : (
          <motion.div
            key="interface"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="flex flex-col min-h-screen container mx-auto pt-4 md:pt-10 pb-6 px-2"
          >
            {/* Header */}
            <header className="relative z-20 shrink-0 mb-2 md:mb-6 w-full max-w-5xl mx-auto text-stone-800">
               {/* Mobile Header Layout */}
               <div className="flex flex-col items-center justify-center gap-2 md:hidden pt-2 pb-2">
                 <h1 
                    className="font-editorial text-2xl font-bold tracking-tight uppercase text-center cursor-pointer pointer-events-auto z-50 px-2"
                    onClick={(e) => { e.stopPropagation(); handleAdminLogin(); }}
                 >
                    L'Observateur
                 </h1>
                 <button 
                   onClick={() => setActiveSection('cover')}
                   className="text-[10px] font-bold tracking-widest text-stone-400 hover:text-stone-900 transition-colors uppercase flex items-center gap-1 z-30 pointer-events-auto relative mt-1"
                 >
                   &larr; Back to Cover
                 </button>
               </div>

               {/* Desktop Header Layout */}
               <div className="hidden md:flex items-center justify-center w-full px-4 md:px-12 h-16 relative">
                 <button 
                   onClick={() => setActiveSection('cover')}
                   className="text-xs font-bold tracking-widest text-stone-400 hover:text-stone-900 transition-colors uppercase flex items-center gap-1 z-30 pointer-events-auto absolute left-4 md:left-12 top-1/2 -translate-y-1/2"
                 >
                   &larr; Back to Cover
                 </button>

                 <h1 
                    className="font-editorial text-3xl font-bold tracking-tight uppercase text-center cursor-pointer pointer-events-auto z-50 px-4 py-2"
                    onClick={(e) => { e.stopPropagation(); handleAdminLogin(); }}
                 >
                    L'Observateur
                 </h1>

                 <div className="font-sans text-xs tracking-[0.2em] uppercase font-bold text-stone-500 absolute right-4 md:right-12 top-1/2 -translate-y-1/2 z-30">
                   RECORDS BUREAU
                 </div>
               </div>
            </header>

            {/* Folder Layout Container */}
            <main className="w-full max-w-5xl h-[92vh] mx-auto relative z-10 flex px-1 sm:px-4 md:px-8 transition-all duration-700">
               {/* Invisible Left spacer to perfectly center the main box against the right tabs */}
               <div className="w-12 md:w-16 shrink-0 hidden sm:block pointer-events-none"></div>

               {/* Main Vertical Folder Body */}
               <div 
                 className={`flex-1 ${currentActiveColorCode?.bg || 'bg-[#FAFAFA]'} border border-stone-300 rounded-l-md sm:rounded-l-[12px] rounded-br-lg shadow-[5px_20px_50px_rgba(0,0,0,0.1)] relative z-20 overflow-hidden flex flex-col transition-colors duration-500`}
               >
                {/* Content Scroller */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden w-full h-full relative z-10 p-4 md:p-10 pl-6 md:pl-10">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {activeSection === 'world' && (
                      <motion.div
                        key={editingWorldId || (isAddingWorld ? 'add-form' : activeWorld?.id || 'empty')}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ duration: 0.3 }}
                        className="h-full min-h-full"
                      >
                        {isAddingWorld ? (
                          <AddGenericDocForm 
                            onSave={handleSaveWorld} 
                            onCancel={() => {
                              if (editingWorldId) {
                                 setEditingWorldId(null);
                              } else if (!needToAddFirstWorld) {
                                 setActiveWorldId(worlds[0].id);
                              }
                            }} 
                            showCancel={!needToAddFirstWorld || editingWorldId !== null}
                            initialData={editingWorldId ? worlds.find(w => w.id === editingWorldId) : null}
                            sectionTitle="세계관 배경"
                          />
                        ) : (
                          activeWorld && <GenericDocProfile doc={activeWorld} onDelete={(id) => handleDelete(id, 'world')} onEdit={() => setEditingWorldId(activeWorld.id)} sectionTitle="세계관 배경" isAdmin={isAdmin} />
                        )}
                      </motion.div>
                    )}
                    {activeSection === 'families' && (
                      <motion.div
                        key={editingFamilyId || (isAddingFamily ? 'add-form' : activeFamily?.id || 'empty')}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ duration: 0.3 }}
                        className="h-full min-h-full"
                      >
                        {isAddingFamily ? (
                          <AddGenericDocForm 
                            onSave={handleSaveFamily} 
                            onCancel={() => {
                              if (editingFamilyId) {
                                 setEditingFamilyId(null);
                              } else if (!needToAddFirstFamily) {
                                 setActiveFamilyId(families[0].id);
                              }
                            }} 
                            showCancel={!needToAddFirstFamily || editingFamilyId !== null}
                            initialData={editingFamilyId ? families.find(f => f.id === editingFamilyId) : null}
                            sectionTitle="주요 재벌가"
                          />
                        ) : (
                          activeFamily && <GenericDocProfile doc={activeFamily} onDelete={(id) => handleDelete(id, 'family')} onEdit={() => setEditingFamilyId(activeFamily.id)} sectionTitle="주요 재벌가" isAdmin={isAdmin} />
                        )}
                      </motion.div>
                    )}
                    {activeSection === 'characters' && (
                      <motion.div
                        key={editingCharId || (isAdding ? 'add-form' : activeChar?.id || 'empty')}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ duration: 0.3 }}
                        className="h-full min-h-full"
                      >
                        {isAdding ? (
                          <AddCharacterForm 
                            onSave={handleSaveChar} 
                            onCancel={() => {
                              if (editingCharId) {
                                 setEditingCharId(null);
                              } else if (!needToAddFirst) {
                                 setActiveTabId(characters[0].id);
                              }
                            }} 
                            showCancel={!needToAddFirst || editingCharId !== null}
                            initialData={editingCharId ? characters.find(c => c.id === editingCharId) : null}
                          />
                        ) : (
                          activeChar && <CharacterProfile char={activeChar} onDelete={handleDelete} onEdit={() => setEditingCharId(activeChar.id)} isAdmin={isAdmin} />
                        )}
                      </motion.div>
                    )}
                    {activeSection === 'intlCharacters' && (
                      <motion.div
                        key={editingIntlCharId || (isAddingIntl ? 'add-form' : activeIntlChar?.id || 'empty')}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ duration: 0.3 }}
                        className="h-full min-h-full"
                      >
                        {isAddingIntl ? (
                          <AddCharacterForm 
                            onSave={handleSaveIntlChar} 
                            onCancel={() => {
                              if (editingIntlCharId) {
                                 setEditingIntlCharId(null);
                              } else if (!needToAddFirstIntl) {
                                 setActiveIntlTabId(intlCharacters[0].id);
                              }
                            }} 
                            showCancel={!needToAddFirstIntl || editingIntlCharId !== null}
                            initialData={editingIntlCharId ? intlCharacters.find(c => c.id === editingIntlCharId) : null}
                          />
                        ) : (
                          activeIntlChar && <CharacterProfile char={activeIntlChar} onDelete={(id) => handleDelete(id, 'intlCharacter')} onEdit={() => setEditingIntlCharId(activeIntlChar.id)} isAdmin={isAdmin} />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Right Side Vertical Tabs */}
              {activeSection === 'characters' && (
              <div className="flex flex-col gap-[4px] w-12 md:w-16 pt-8 relative z-30 -ml-[1px] overflow-y-auto no-scrollbar pb-12">
                {characters.map((char) => {
                  const isActive = !isAdding && activeTabId === char.id;
                  const colorData = FOLDER_COLORS[parseInt(char.folderColor) || 0];
                  
                  return (
                    <button
                      key={char.id}
                      draggable={isAdmin}
                      onDragStart={(e) => handleDragStart(e, char.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, char.id, 'characters')}
                      onClick={() => {
                        setEditingCharId(null);
                        setActiveTabId(char.id);
                      }}
                      className={`
                        shrink-0 h-24 md:h-32 rounded-r-[12px] border-y border-r border-stone-300 flex items-center justify-center transition-all outline-none
                        ${isActive 
                          ? `w-12 md:w-16 ${colorData.bg} z-30 font-bold text-stone-900 border-l-0` 
                          : `w-10 md:w-14 ${colorData.tab} bg-opacity-80 z-10 hover:z-20 text-stone-600 hover:text-stone-900 hover:bg-opacity-100 hover:w-11 md:hover:w-15 border-l`}
                      `}
                    >
                      <span 
                        className="font-gowun font-bold text-xl md:text-[24px] tracking-wider break-all w-full flex items-center justify-center px-1 leading-none"
                        style={{ writingMode: 'vertical-rl' }}
                      >
                        {char.name.split(' ')[0].substring(0, 4)}
                      </span>
                    </button>
                  );
                })}

                {/* Add New Tab */}
                {isAdmin && (
                <button
                  onClick={() => {
                    setEditingCharId(null);
                    setActiveTabId('add-new');
                  }}
                  className={`
                    shrink-0 h-20 md:h-24 mt-2 rounded-r-[12px] border-y border-r border-stone-300 flex flex-col items-center justify-center transition-all text-stone-600
                    ${isAdding ? 'w-12 md:w-16 z-30 font-bold text-stone-900 border-l-0 bg-[#FDFBF7]' : 'w-10 md:w-14 bg-[#e5e5e5] hover:bg-stone-200 z-10 hover:z-20 hover:w-11 md:hover:w-15 text-stone-400 hover:text-stone-700 border-l'}
                  `}
                >
                  <Plus size={16} className="mb-2 hidden md:block" />
                  <Plus size={12} className="mb-1 md:hidden" />
                  <span 
                    className="font-sans font-bold text-[10px] md:text-[11px] tracking-widest whitespace-nowrap uppercase"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    NEW
                  </span>
                </button>
                )}
              </div>
              )}

              {activeSection === 'intlCharacters' && (
              <div className="flex flex-col gap-[4px] w-12 md:w-16 pt-8 relative z-30 -ml-[1px] overflow-y-auto no-scrollbar pb-12">
                {intlCharacters.map((char) => {
                  const isActive = !isAddingIntl && activeIntlTabId === char.id;
                  const colorData = FOLDER_COLORS[parseInt(char.folderColor) || 0];
                  
                  return (
                    <button
                      key={char.id}
                      draggable={isAdmin}
                      onDragStart={(e) => handleDragStart(e, char.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, char.id, 'intlCharacters')}
                      onClick={() => {
                        setEditingIntlCharId(null);
                        setActiveIntlTabId(char.id);
                      }}
                      className={`
                        shrink-0 h-24 md:h-32 rounded-r-[12px] border-y border-r border-stone-300 flex items-center justify-center transition-all outline-none
                        ${isActive 
                          ? `w-12 md:w-16 ${colorData.bg} z-30 font-bold text-stone-900 border-l-0` 
                          : `w-10 md:w-14 ${colorData.tab} bg-opacity-80 z-10 hover:z-20 text-stone-600 hover:text-stone-900 hover:bg-opacity-100 hover:w-11 md:hover:w-15 border-l`}
                      `}
                    >
                      <span 
                        className="font-gowun font-bold text-xl md:text-[24px] tracking-wider break-all w-full flex items-center justify-center px-1 leading-none"
                        style={{ writingMode: 'vertical-rl' }}
                      >
                        {char.name.split(' ')[0].substring(0, 4)}
                      </span>
                    </button>
                  );
                })}

                {/* Add New Tab */}
                {isAdmin && (
                <button
                  onClick={() => {
                    setEditingIntlCharId(null);
                    setActiveIntlTabId('add-new');
                  }}
                  className={`
                    shrink-0 h-20 md:h-24 mt-2 rounded-r-[12px] border-y border-r border-stone-300 flex flex-col items-center justify-center transition-all text-stone-600
                    ${isAddingIntl ? 'w-12 md:w-16 z-30 font-bold text-stone-900 border-l-0 bg-[#FDFBF7]' : 'w-10 md:w-14 bg-[#e5e5e5] hover:bg-stone-200 z-10 hover:z-20 hover:w-11 md:hover:w-15 text-stone-400 hover:text-stone-700 border-l'}
                  `}
                >
                  <Plus size={16} className="mb-2 hidden md:block" />
                  <Plus size={12} className="mb-1 md:hidden" />
                  <span 
                    className="font-sans font-bold text-[10px] md:text-[11px] tracking-widest whitespace-nowrap uppercase"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    NEW
                  </span>
                </button>
                )}
              </div>
              )}

              {activeSection === 'world' && (
              <div className="flex flex-col gap-[4px] w-12 md:w-16 pt-8 relative z-30 -ml-[1px] overflow-y-auto no-scrollbar pb-12">
                {worlds.map((world) => {
                  const isActive = !isAddingWorld && activeWorldId === world.id;
                  const colorData = FOLDER_COLORS[parseInt(world.folderColor) || 0];
                  
                  return (
                    <button
                      key={world.id}
                      draggable={isAdmin}
                      onDragStart={(e) => handleDragStart(e, world.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, world.id, 'worlds')}
                      onClick={() => {
                        setEditingWorldId(null);
                        setActiveWorldId(world.id);
                      }}
                      className={`
                        shrink-0 h-24 md:h-32 rounded-r-[12px] border-y border-r border-stone-300 flex items-center justify-center transition-all outline-none
                        ${isActive 
                          ? `w-12 md:w-16 ${colorData.bg} z-30 font-bold text-stone-900 border-l-0` 
                          : `w-10 md:w-14 ${colorData.tab} bg-opacity-80 z-10 hover:z-20 text-stone-600 hover:text-stone-900 hover:bg-opacity-100 hover:w-11 md:hover:w-15 border-l`}
                      `}
                    >
                      <span 
                        className="font-gowun font-bold text-xl md:text-[24px] tracking-wider break-all w-full flex items-center justify-center px-1 leading-none"
                        style={{ writingMode: 'vertical-rl' }}
                      >
                        {world.indexText ? world.indexText.substring(0, 4) : world.title.split(' ')[0].substring(0, 4)}
                      </span>
                    </button>
                  );
                })}

                {/* Add New Tab */}
                {isAdmin && (
                <button
                  onClick={() => {
                    setEditingWorldId(null);
                    setActiveWorldId('add-new');
                  }}
                  className={`
                    shrink-0 h-20 md:h-24 mt-2 rounded-r-[12px] border-y border-r border-stone-300 flex flex-col items-center justify-center transition-all text-stone-600
                    ${isAddingWorld ? 'w-12 md:w-16 z-30 font-bold text-stone-900 border-l-0 bg-[#FDFBF7]' : 'w-10 md:w-14 bg-[#e5e5e5] hover:bg-stone-200 z-10 hover:z-20 hover:w-11 md:hover:w-15 text-stone-400 hover:text-stone-700 border-l'}
                  `}
                >
                  <Plus size={16} className="mb-2 hidden md:block" />
                  <Plus size={12} className="mb-1 md:hidden" />
                  <span 
                    className="font-sans font-bold text-[10px] md:text-[11px] tracking-widest whitespace-nowrap uppercase"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    NEW
                  </span>
                </button>
                )}
              </div>
              )}

              {activeSection === 'families' && (
              <div className="flex flex-col gap-[4px] w-12 md:w-16 pt-8 relative z-30 -ml-[1px] overflow-y-auto no-scrollbar pb-12">
                {families.map((family) => {
                  const isActive = !isAddingFamily && activeFamilyId === family.id;
                  const colorData = FOLDER_COLORS[parseInt(family.folderColor) || 0];
                  
                  return (
                    <button
                      key={family.id}
                      draggable={isAdmin}
                      onDragStart={(e) => handleDragStart(e, family.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, family.id, 'families')}
                      onClick={() => {
                        setEditingFamilyId(null);
                        setActiveFamilyId(family.id);
                      }}
                      className={`
                        shrink-0 h-24 md:h-32 rounded-r-[12px] border-y border-r border-stone-300 flex items-center justify-center transition-all outline-none
                        ${isActive 
                          ? `w-12 md:w-16 ${colorData.bg} z-30 font-bold text-stone-900 border-l-0` 
                          : `w-10 md:w-14 ${colorData.tab} bg-opacity-80 z-10 hover:z-20 text-stone-600 hover:text-stone-900 hover:bg-opacity-100 hover:w-11 md:hover:w-15 border-l`}
                      `}
                    >
                      <span 
                        className="font-gowun font-bold text-xl md:text-[24px] tracking-wider break-all w-full flex items-center justify-center px-1 leading-none"
                        style={{ writingMode: 'vertical-rl' }}
                      >
                        {family.title.split(' ')[0].substring(0, 4)}
                      </span>
                    </button>
                  );
                })}

                {/* Add New Tab */}
                {isAdmin && (
                <button
                  onClick={() => {
                    setEditingFamilyId(null);
                    setActiveFamilyId('add-new');
                  }}
                  className={`
                    shrink-0 h-20 md:h-24 mt-2 rounded-r-[12px] border-y border-r border-stone-300 flex flex-col items-center justify-center transition-all text-stone-600
                    ${isAddingFamily ? 'w-12 md:w-16 z-30 font-bold text-stone-900 border-l-0 bg-[#FDFBF7]' : 'w-10 md:w-14 bg-[#e5e5e5] hover:bg-stone-200 z-10 hover:z-20 hover:w-11 md:hover:w-15 text-stone-400 hover:text-stone-700 border-l'}
                  `}
                >
                  <Plus size={16} className="mb-2 hidden md:block" />
                  <Plus size={12} className="mb-1 md:hidden" />
                  <span 
                    className="font-sans font-bold text-[10px] md:text-[11px] tracking-widest whitespace-nowrap uppercase"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    NEW
                  </span>
                </button>
                )}
              </div>
              )}

            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Login Modal */}
      <SafePortal>
        <AnimatePresence>
          {showAdminModal && (
            <motion.div
              className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 pointer-events-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div 
                className="bg-white border border-stone-300 shadow-2xl p-6 md:p-8 shrink-0 w-full max-w-[400px] relative pointer-events-auto"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
              >
                <button 
                  onClick={() => setShowAdminModal(false)}
                  className="absolute top-4 right-4 text-stone-400 hover:text-stone-800 transition-colors"
                  title="닫기"
                >
                  <X size={20} />
                </button>
                
                <h2 className="font-editorial text-2xl font-bold text-stone-900 mb-2 uppercase tracking-widest text-center">Admin Access</h2>
                <p className="text-sm text-stone-500 mb-6 text-center">관리자 비밀번호를 입력하세요 (기본: <span className="font-mono">1234</span>)</p>
                
                <form onSubmit={submitAdminLogin} className="flex flex-col gap-4">
                  <input
                    type="password"
                    value={adminPasswordInput}
                    onChange={(e) => setAdminPasswordInput(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-300 p-3 text-center tracking-[0.3em] font-mono focus:outline-none focus:border-stone-800 focus:bg-white transition-colors"
                    placeholder="••••"
                    autoFocus
                  />
                  
                  {adminError && (
                    <p className="text-red-600 text-xs font-bold text-center uppercase tracking-wider">{adminError}</p>
                  )}
                  
                  <button
                    type="submit"
                    className="w-full bg-stone-900 text-white font-sans font-bold uppercase tracking-widest text-xs py-4 hover:bg-stone-800 transition-colors mt-2 text-center flex items-center justify-center cursor-pointer"
                  >
                    Verify
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </SafePortal>

      <SafePortal>
        <AnimatePresence>
          {confirmDelete && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-stone-950/95 backdrop-blur-md z-[9999] flex items-center justify-center p-4 pointer-events-auto"
            >
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                className="bg-stone-50 border-2 border-stone-800 p-8 pt-10 max-w-sm w-full rounded-sm shadow-2xl relative"
              >
                <h2 className="font-editorial text-2xl font-bold mb-4 tracking-tight">CONFIRM DELETION</h2>
                <p className="font-gowun text-lg mb-8 leading-relaxed text-stone-700">이 문서를 아카이브에서 완전히 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.</p>
                <div className="flex justify-end gap-3 font-sans">
                  <button onClick={() => setConfirmDelete(null)} className="px-5 py-2.5 border border-stone-800 text-stone-600 hover:bg-stone-200 hover:text-stone-900 transition-colors text-xs tracking-widest font-bold uppercase cursor-pointer">CANCEL</button>
                  <button onClick={executeDelete} className="px-5 py-2.5 bg-red-800 text-white hover:bg-red-900 transition-colors text-xs tracking-widest font-bold uppercase cursor-pointer">DELETE</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </SafePortal>

      {isAdmin && (
        <div className="fixed top-0 right-0 z-50 p-2 flex gap-2 w-full justify-end pointer-events-none">
          <label className="text-[10px] text-stone-600 bg-stone-200 border border-stone-300 px-3 py-1.5 shadow-sm cursor-pointer hover:bg-stone-300 transition-colors uppercase font-bold tracking-widest pointer-events-auto">
            Import Data
            <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
          </label>
          <button 
            onClick={handleExportData} 
            disabled={isExporting}
            className="text-[10px] text-white bg-stone-800 px-3 py-1.5 shadow-sm hover:bg-stone-700 transition-colors uppercase font-bold tracking-widest pointer-events-auto"
          >
            {isExporting ? 'Exporting...' : 'Export Data'}
          </button>
        </div>
      )}
    </div>
  );
}
