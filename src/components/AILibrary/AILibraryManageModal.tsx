import React, { useState, useEffect } from 'react';
import { LibraryAITool, LIBRARY_CATEGORIES, LibraryCategory, LibraryPricingType } from '../../data/aiLibraryData';
import { X, Save, Plus, AlertCircle, Sparkles, Globe, CreditCard, Image as ImageIcon } from 'lucide-react';
import { feedback } from '../../utils/feedback';

interface AILibraryManageModalProps {
  toolToEdit: LibraryAITool | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (tool: LibraryAITool) => void;
  totalToolsCount: number;
}

export const AILibraryManageModal: React.FC<AILibraryManageModalProps> = ({
  toolToEdit,
  isOpen,
  onClose,
  onSave,
  totalToolsCount,
}) => {
  const isEditing = !!toolToEdit;

  const DEFAULT_IMAGE_URL =
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80';

  const [name, setName] = useState(toolToEdit?.name || '');
  const [category, setCategory] = useState<string>(toolToEdit?.category || LIBRARY_CATEGORIES[0]);
  const [tagline, setTagline] = useState(toolToEdit?.tagline || '');
  const [description, setDescription] = useState(toolToEdit?.description || '');
  const [featuresText, setFeaturesText] = useState(toolToEdit?.features.join('\n') || '');
  const [pricingType, setPricingType] = useState<LibraryPricingType>(toolToEdit?.pricingType || 'freemium');
  const [pricingDetails, setPricingDetails] = useState(toolToEdit?.pricingDetails || '');
  const [accessUrl, setAccessUrl] = useState(toolToEdit?.accessUrl || 'https://');
  const [pricingUrl, setPricingUrl] = useState(toolToEdit?.pricingUrl || 'https://');
  const [imageUrl, setImageUrl] = useState(toolToEdit?.imageUrl || DEFAULT_IMAGE_URL);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(toolToEdit?.name || '');
    setCategory(toolToEdit?.category || LIBRARY_CATEGORIES[0]);
    setTagline(toolToEdit?.tagline || '');
    setDescription(toolToEdit?.description || '');
    setFeaturesText(toolToEdit?.features?.join('\n') || '');
    setPricingType(toolToEdit?.pricingType || 'freemium');
    setPricingDetails(toolToEdit?.pricingDetails || '');
    setAccessUrl(toolToEdit?.accessUrl || 'https://');
    setPricingUrl(toolToEdit?.pricingUrl || 'https://');
    setImageUrl(toolToEdit?.imageUrl || DEFAULT_IMAGE_URL);
    setErrorMsg(null);
  }, [isOpen, toolToEdit]);

  if (!isOpen) return null;

  const isValidHttpUrl = (raw: string): boolean => {
    try {
      const parsed = new URL(raw.trim());
      return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && Boolean(parsed.hostname);
    } catch {
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('Por favor, informe o nome da Inteligência Artificial.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Por favor, informe uma descrição detalhada em português.');
      return;
    }
    if (!isValidHttpUrl(accessUrl)) {
      setErrorMsg('Por favor, informe um Link Oficial de Acesso válido (ex: https://site.com).');
      return;
    }
    if (!isValidHttpUrl(pricingUrl)) {
      setErrorMsg('Por favor, informe um Link Oficial de Planos ou Compra válido (ex: https://site.com/pricing).');
      return;
    }
    if (imageUrl.trim() && !isValidHttpUrl(imageUrl)) {
      setErrorMsg('A URL da imagem precisa ser um endereço válido iniciado por https:// ou http://.');
      return;
    }

    const featuresList = featuresText
      .split('\n')
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    const categoryIdx = LIBRARY_CATEGORIES.indexOf(category as LibraryCategory) + 1 || 1;

    const pricingLabelMap: Record<LibraryPricingType, string> = {
      gratuito: 'Gratuito',
      freemium: 'Plano Gratuito Limitado (Freemium)',
      pago: 'Pago',
    };

    const newOrUpdatedTool: LibraryAITool = {
      id: toolToEdit?.id || `lib-custom-${Date.now()}`,
      number: toolToEdit?.number || totalToolsCount + 1,
      name: name.trim(),
      category: category,
      categoryIndex: categoryIdx,
      tagline: tagline.trim() || 'Ferramenta avançada de inteligência artificial',
      description: description.trim(),
      features: featuresList.length > 0 ? featuresList : ['Recursos avançados de inteligência artificial'],
      pricingType: pricingType,
      pricingLabel: pricingLabelMap[pricingType],
      pricingDetails: pricingDetails.trim() || (pricingType === 'gratuito' ? 'Totalmente gratuito para uso.' : 'Consulte o site oficial para detalhes de planos e assinaturas.'),
      accessUrl: accessUrl.trim(),
      pricingUrl: pricingUrl.trim(),
      imageUrl: imageUrl.trim() || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
      isVerified: true,
      updatedAt: Date.now(),
      createdAt: toolToEdit?.createdAt || Date.now(),
    };

    feedback.feedback('launch');
    onSave(newOrUpdatedTool);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#03070d] border border-[#00e5ff]/60 rounded-3xl overflow-hidden shadow-[0_0_40px_rgba(0,229,255,0.25)] my-8 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-cyan-950 bg-black/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-[#00e5ff]/50 flex items-center justify-center text-[#00e5ff] shadow-[0_0_10px_rgba(0,229,255,0.3)]">
              {isEditing ? <Sparkles className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                {isEditing ? `Editar IA: ${toolToEdit.name}` : 'Cadastrar Nova Inteligência Artificial'}
              </h3>
              <p className="text-xs text-slate-400">
                {isEditing ? 'Atualize os dados e links oficiais da ferramenta' : 'Adicione uma nova ferramenta à Biblioteca NEXUS'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              onClose();
            }}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-rose-950/80 border border-rose-500/60 text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Row 1: Name and Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
                Nome da IA *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Midjourney, Claude, etc."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] focus:ring-1 focus:ring-[#00e5ff] text-sm text-white placeholder-slate-600 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
                Categoria (10 Categorias) *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] text-sm text-white outline-none"
              >
                {LIBRARY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Tagline */}
          <div>
            <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
              Slogan Curto / Tagline
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Ex: O padrão ouro em estética e realismo fotográfico generativo"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] text-sm text-white placeholder-slate-600 outline-none transition-all"
            />
          </div>

          {/* Row 3: Description */}
          <div>
            <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
              Descrição em Português *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva detalhadamente o que a ferramenta faz, seu público-alvo e seus diferenciais em português brasileiro..."
              className="w-full px-3.5 py-2 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] text-sm text-white placeholder-slate-600 outline-none resize-none"
              required
            />
          </div>

          {/* Row 4: Features */}
          <div>
            <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
              Principais Funcionalidades (1 por linha)
            </label>
            <textarea
              rows={3}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              placeholder="Funcionalidade 1&#10;Funcionalidade 2&#10;Funcionalidade 3"
              className="w-full px-3.5 py-2 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] text-xs text-white placeholder-slate-600 outline-none resize-none font-mono"
            />
          </div>

          {/* Row 5: Pricing Type and Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
                Tipo de Preço *
              </label>
              <select
                value={pricingType}
                onChange={(e) => setPricingType(e.target.value as LibraryPricingType)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] text-xs text-white outline-none"
              >
                <option value="gratuito">Gratuito (100% grátis)</option>
                <option value="freemium">Plano Gratuito Limitado (Freemium)</option>
                <option value="pago">Pago (Requer assinatura)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1">
                Detalhes do Preço (Informação Real)
              </label>
              <input
                type="text"
                value={pricingDetails}
                onChange={(e) => setPricingDetails(e.target.value)}
                placeholder="Ex: Gratuito com cotas diárias; planos Pro a partir de US$ 20/mês."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] text-xs text-white placeholder-slate-600 outline-none"
              />
            </div>
          </div>

          {/* Row 6: Official URLs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1 flex items-center gap-1">
                <Globe className="w-3 h-3 text-[#00e5ff]" />
                <span>Link Oficial de Acesso *</span>
              </label>
              <input
                type="url"
                value={accessUrl}
                onChange={(e) => setAccessUrl(e.target.value)}
                placeholder="https://exemplo.com"
                className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] text-xs text-cyan-300 outline-none font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1 flex items-center gap-1">
                <CreditCard className="w-3 h-3 text-[#00e5ff]" />
                <span>Link Oficial de Planos ou Compra *</span>
              </label>
              <input
                type="url"
                value={pricingUrl}
                onChange={(e) => setPricingUrl(e.target.value)}
                placeholder="https://exemplo.com/pricing"
                className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] text-xs text-cyan-300 outline-none font-mono"
                required
              />
            </div>
          </div>

          {/* Row 7: Image URL */}
          <div>
            <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1 flex items-center gap-1">
              <ImageIcon className="w-3 h-3 text-[#00e5ff]" />
              <span>URL da Fotografia / Logotipo Oficial</span>
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] text-xs text-slate-300 outline-none font-mono"
            />
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t border-cyan-950 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                onClose();
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 font-medium transition-colors"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#00e5ff] hover:bg-[#38bdf8] text-black font-bold text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.4)] active:scale-95 transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Salvar Alterações' : 'Cadastrar Ferramenta'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
