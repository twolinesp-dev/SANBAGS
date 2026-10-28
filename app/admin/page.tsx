"use client";
import { useState, useEffect, useRef } from "react";
import type { ImageConfig } from "@/lib/types";
import { Upload, Save, LogIn, Image as ImageIcon, Layers, Factory, Move, Plus, Trash2, Eye, FileText, PanelTop, LayoutList, GripVertical, MessageSquareText, LogOut, ShieldCheck, ChevronDown } from "lucide-react";
import DOMPurify from "isomorphic-dompurify";

type Message = { id: string | number; name: string; phone: string; message: string; createdAt: string };

function ImageUploader({ currentUrl, onUpdate, label }: { currentUrl: string; onUpdate: (url: string) => void; label: string }) {
  const [uploading, setUploading] = useState(false);
  const [urlMode, setUrlMode] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert("Invalid file type. Only JPEG, PNG, and WebP are allowed.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("File is too large. Maximum size is 2MB.");
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdate(reader.result as string);
        setUploading(false);
      };
      reader.onerror = () => {
        alert("Upload failed");
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      alert("Upload failed");
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 space-y-3">
      <p className="text-sm font-semibold text-[#1A1A1A] uppercase tracking-wider">{label}</p>
      {currentUrl && (
        <div className="relative w-full h-40 rounded-xl overflow-hidden bg-[#EAEAEA]">
          <img src={currentUrl} alt={label} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex-1 py-2.5 px-4 rounded-xl bg-[#8B7355] text-white text-sm font-medium hover:bg-[#C9A84C] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Upload size={16} /> {uploading ? "Uploading..." : "Upload File"}
        </button>
        <button
          onClick={() => setUrlMode(!urlMode)}
          className="py-2.5 px-4 rounded-xl border border-[#C9B8A6] text-[#8B7355] text-sm font-medium hover:bg-[#EAEAEA] transition-colors"
        >
          URL
        </button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
      {urlMode && (
        <div className="flex gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="flex-1 px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C]"
          />
          <button
            onClick={() => { if (urlInput) { onUpdate(urlInput); setUrlInput(""); setUrlMode(false); } }}
            className="px-4 py-2 rounded-xl bg-[#C9A84C] text-white text-sm font-medium"
          >
            Set
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  const [userRole, setUserRole] = useState<"admin" | "messages" | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [loginError, setLoginError] = useState("");
  const [require2fa, setRequire2fa] = useState(false);
  const [twoFactorToken, setTwoFactorToken] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [twoFactorSetupToken, setTwoFactorSetupToken] = useState("");
  const [messagesData, setMessagesData] = useState<Message[]>([]);
  const [config, setConfig] = useState<ImageConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("hero");
  const [csrfToken, setCsrfToken] = useState("");
  const [expandedProduct, setExpandedProduct] = useState<number | null>(null);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  useEffect(() => {
    fetch('/api/auth/csrf', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.csrfToken) setCsrfToken(data.csrfToken);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const res = await fetch('/api/config', { credentials: 'include' });
        if (res.status === 401) {
          setUserRole(null);
          return;
        }
        if (res.ok) {
          setConfig(await res.json());
        } else {
          setConfig({ hero: { mainImage: "" }, banners: [], products: [], manufacturing: { image: "" }, parallax: [] });
        }
      } catch (err) {
        console.error("Failed to load config");
        setConfig({ hero: { mainImage: "" }, banners: [], products: [], manufacturing: { image: "" }, parallax: [] });
      }
    };
    loadConfig();
  }, [userRole]);

  useEffect(() => {
    if (!userRole) return;
    const loadMessages = async () => {
      try {
        const res = await fetch('/api/messages', { credentials: 'include' });
        if (res.status === 401) {
          setUserRole(null);
          return;
        }
        if (res.ok) {
          setMessagesData(await res.json());
        }
      } catch (e) {
        console.error("Messages fetch failed");
      }
    };
    loadMessages();
  }, [userRole]);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.authenticated) {
          setUserRole(data.user.role);
          if (data.user.role === "messages") setActiveTab("messages");
        } else {
          setUserRole(null);
        }
        setLoading(false);
      })
      .catch(() => {
        setUserRole(null);
        setLoading(false);
      });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        credentials: 'include',
        body: JSON.stringify({ username, password, token: require2fa ? twoFactorToken : undefined })
      });
      const data = await res.json();
      
      if (!res.ok) {
        setLoginError(data.error || "Login failed");
        return;
      }

      if (data.require2fa) {
        setRequire2fa(true);
        return;
      }

      setUserRole(data.role);
      if (data.role === "messages") setActiveTab("messages");
    } catch (err) {
      setLoginError("An unexpected error occurred");
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { 
      method: 'POST',
      headers: { 'X-CSRF-Token': csrfToken },
      credentials: 'include'
    });
    setUserRole(null);
    setUsername("");
    setPassword("");
    setRequire2fa(false);
    setTwoFactorToken("");
  };

  const setup2FA = async () => {
    try {
      const res = await fetch('/api/auth/2fa/setup', { 
        method: 'POST',
        headers: { 'X-CSRF-Token': csrfToken },
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) {
        setQrCodeUrl(data.qrCodeUrl);
      } else {
        alert(data.error || "Failed to setup 2FA");
      }
    } catch (e) {
      alert("Error setting up 2FA");
    }
  };

  const verifySetup2FA = async () => {
    try {
      const res = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        credentials: 'include',
        body: JSON.stringify({ token: twoFactorSetupToken })
      });
      const data = await res.json();
      if (res.ok) {
        alert("2FA enabled successfully!");
        setQrCodeUrl("");
        setTwoFactorSetupToken("");
      } else {
        alert(data.error || "Failed to verify token");
      }
    } catch (e) {
      alert("Error verifying 2FA");
    }
  };

  const saveConfig = async () => {
    if (!config) return;
    setSaving(true);
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        credentials: 'include',
        body: JSON.stringify(config)
      });
      if (res.status === 401) {
        setUserRole(null);
        setSaving(false);
        return;
      }
      if (!res.ok) throw new Error("Failed to save");
      window.dispatchEvent(new Event("config-updated"));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error("Save config error");
      alert("Failed to save changes to the server");
    }
    setSaving(false);
  };

  const updateHeroImage = (url: string) => {
    if (!config) return;
    setConfig({ ...config, hero: { mainImage: url } });
  };

  const updateProductImage = (index: number, url: string) => {
    if (!config) return;
    const products = [...config.products];
    products[index] = { ...products[index], image: url };
    setConfig({ ...config, products });
  };

  const updateProductField = (index: number, field: "category" | "title" | "desc", value: string) => {
    if (!config) return;
    const products = [...config.products];
    products[index] = { ...products[index], [field]: DOMPurify.sanitize(value) };
    setConfig({ ...config, products });
  };

  const addProduct = () => {
    if (!config) return;
    const newId = config.products.length > 0 ? Math.max(...config.products.map(p => p.id)) + 1 : 1;
    setConfig({
      ...config,
      products: [...config.products, { id: newId, category: "New Category", title: "New Product", desc: "Product description", image: "" }],
    });
  };

  const addProductToCategory = (categoryName: string) => {
    if (!config) return;
    const newId = config.products.length > 0 ? Math.max(...config.products.map(p => p.id)) + 1 : 1;
    setConfig({
      ...config,
      products: [...config.products, { id: newId, category: categoryName, title: "New Product", desc: "Product description", image: "" }],
    });
  };

  const removeProduct = (index: number) => {
    if (!config) return;
    setConfig({ ...config, products: config.products.filter((_, i) => i !== index) });
  };

  const updateManufacturingImage = (url: string) => {
    if (!config) return;
    setConfig({ ...config, manufacturing: { image: url } });
  };

  const updateParallaxImage = (index: number, url: string) => {
    if (!config) return;
    const parallax = [...config.parallax];
    parallax[index] = { ...parallax[index], image: url };
    setConfig({ ...config, parallax });
  };

  const updateParallaxAlt = (index: number, alt: string) => {
    if (!config) return;
    const parallax = [...config.parallax];
    parallax[index] = { ...parallax[index], alt: DOMPurify.sanitize(alt) };
    setConfig({ ...config, parallax });
  };

  const addParallax = () => {
    if (!config) return;
    const newId = config.parallax.length > 0 ? Math.max(...config.parallax.map(p => p.id)) + 1 : 1;
    setConfig({
      ...config,
      parallax: [...config.parallax, { id: newId, image: "", alt: "New Background Image" }],
    });
  };

  const removeParallax = (index: number) => {
    if (!config) return;
    setConfig({ ...config, parallax: config.parallax.filter((_, i) => i !== index) });
  };

  const addBanner = () => {
    if (!config) return;
    const banners = config.banners ?? [];
    const newId = banners.length > 0 ? Math.max(...banners.map(b => b.id)) + 1 : 1;
    setConfig({ ...config, banners: [...banners, { id: newId, image: "" }] });
  };

  const updateBannerImage = (index: number, url: string) => {
    if (!config) return;
    const banners = [...(config.banners ?? [])];
    banners[index] = { ...banners[index], image: url };
    setConfig({ ...config, banners });
  };

  const removeBanner = (index: number) => {
    if (!config) return;
    setConfig({ ...config, banners: (config.banners ?? []).filter((_, i) => i !== index) });
  };

  const updateContentField = (key: string, value: string) => {
    if (!config) return;
    setConfig({
      ...config,
      content: { ...config.content, [key]: DOMPurify.sanitize(value) },
    });
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    dragItem.current = index;
    // Optional: Make it semi-transparent while dragging
    (e.target as HTMLElement).style.opacity = "0.5";
  };

  const handleDragEnter = (e: React.DragEvent, index: number) => {
    dragOverItem.current = index;
  };

  const handleDragEnd = (e: React.DragEvent) => {
    (e.target as HTMLElement).style.opacity = "1";
    if (dragItem.current !== null && dragOverItem.current !== null && config && config.sectionOrder) {
      const newOrder = [...config.sectionOrder];
      // Swap items
      const draggedItemContent = newOrder[dragItem.current];
      newOrder.splice(dragItem.current, 1);
      newOrder.splice(dragOverItem.current, 0, draggedItemContent);

      setConfig({ ...config, sectionOrder: newOrder });
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  // Login screen
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <p className="text-[#4A4A4A]">Loading...</p>
      </div>
    );
  }

  if (!userRole) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-6">
        <form onSubmit={handleLogin} className="w-full max-w-sm bg-white p-8 rounded-3xl border border-[#EAEAEA] shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-[#8B7355]/10 flex items-center justify-center mx-auto mb-6">
            <LogIn size={28} className="text-[#8B7355]" />
          </div>
          <h1 className="font-outfit font-bold text-2xl text-center text-[#1A1A1A] mb-2">Admin Panel</h1>
          <p className="text-center text-[#4A4A4A] text-sm mb-8">Enter credentials to manage site</p>
          
          {loginError && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm text-center">
              {loginError}
            </div>
          )}

          {!require2fa ? (
            <>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="w-full px-4 py-3 rounded-xl border border-[#C9B8A6] text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20 mb-4"
                required
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-4 py-3 rounded-xl border border-[#C9B8A6] text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20 mb-4"
                required
              />
            </>
          ) : (
            <input
              type="text"
              value={twoFactorToken}
              onChange={(e) => setTwoFactorToken(e.target.value)}
              placeholder="6-digit 2FA Code"
              className="w-full px-4 py-3 rounded-xl border border-[#C9B8A6] text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20 mb-4 text-center tracking-widest font-mono text-lg"
              required
            />
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#8B7355] text-white font-semibold hover:bg-[#C9A84C] transition-colors"
          >
            {require2fa ? "Verify 2FA" : "Login"}
          </button>
        </form>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <p className="text-[#4A4A4A]">Loading configuration...</p>
      </div>
    );
  }

  const allTabs = [
    { key: "layout" as const, label: "Layout Builder", icon: <LayoutList size={18} /> },
    { key: "banners" as const, label: "Banners", icon: <PanelTop size={18} /> },
    { key: "hero" as const, label: "Hero", icon: <ImageIcon size={18} /> },
    { key: "products" as const, label: "Products", icon: <Layers size={18} /> },
    { key: "manufacturing" as const, label: "Manufacturing", icon: <Factory size={18} /> },
    { key: "parallax" as const, label: "Parallax BG", icon: <Move size={18} /> },
    { key: "content" as const, label: "Text Content", icon: <FileText size={18} /> },
    { key: "messages" as const, label: "Messages", icon: <MessageSquareText size={18} /> },
    { key: "security" as const, label: "Security", icon: <ShieldCheck size={18} /> },
  ];

  const tabs = userRole === "messages" ? allTabs.filter(t => t.key === "messages" || t.key === "security") : allTabs;

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Header */}
      <header className="bg-white border-b border-[#EAEAEA] sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="SANBAGS" className="h-8 w-auto object-contain" />
            <span className="text-[#8B7355] font-outfit font-semibold text-lg">Admin Panel</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              className="px-4 py-2 rounded-xl border border-[#C9B8A6] text-[#8B7355] text-sm font-medium hover:bg-[#EAEAEA] transition-colors flex items-center gap-2"
            >
              <Eye size={16} /> View Site
            </a>
            <button
              onClick={saveConfig}
              disabled={saving || userRole === "messages"}
              className={`px-6 py-2 rounded-xl text-white text-sm font-semibold flex items-center gap-2 transition-colors ${saved ? "bg-green-500" : (saving || userRole === "messages") ? "bg-[#C9B8A6]" : "bg-[#8B7355] hover:bg-[#C9A84C]"
                } disabled:opacity-50`}
            >
              <Save size={16} /> {saved ? "Saved!" : saving ? "Saving..." : "Save Changes"}
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-red-50 text-red-600 text-sm font-semibold flex items-center gap-2 hover:bg-red-100 transition-colors"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as string)}
              className={`px-5 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === tab.key
                ? "bg-[#8B7355] text-white shadow-lg shadow-[#8B7355]/20"
                : "bg-white text-[#4A4A4A] border border-[#EAEAEA] hover:border-[#C9B8A6]"
                }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Layout Builder Tab */}
        {activeTab === "layout" && config.sectionOrder && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h2 className="font-outfit font-bold text-2xl text-[#1A1A1A] mb-2">Drag & Drop Layout Builder</h2>
              <p className="text-[#4A4A4A] text-sm">Rearrange the main sections of your website by dragging them up or down. Don't forget to click "Save Changes".</p>
            </div>

            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 flex flex-col gap-3">
              {config.sectionOrder.map((sectionName, index) => (
                <div
                  key={sectionName}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragEnter={(e) => handleDragEnter(e, index)}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  className="flex items-center gap-4 bg-[#FAFAFA] border border-[#C9B8A6]/50 rounded-xl px-5 py-4 cursor-grab active:cursor-grabbing hover:bg-white hover:border-[#C9A84C] transition-all shadow-sm"
                >
                  <GripVertical size={20} className="text-[#8B7355]/50" />
                  <span className="font-outfit font-bold text-[#1A1A1A] capitalize text-lg">
                    {sectionName === 'whyus' ? 'Why Us' : sectionName} Section
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Banners Tab */}
        {activeTab === "banners" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-outfit font-bold text-2xl text-[#1A1A1A] mb-2">Banner Images</h2>
                <p className="text-[#4A4A4A] text-sm">Full-width promotional banners displayed at the top of the homepage. Upload wide landscape images (recommended 1920×600).</p>
              </div>
              <button onClick={addBanner} className="px-4 py-2 rounded-xl bg-[#C9A84C] text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#8B7355] transition-colors">
                <Plus size={16} /> Add Banner
              </button>
            </div>
            {(config.banners ?? []).length === 0 && (
              <div className="bg-white rounded-2xl border-2 border-dashed border-[#C9B8A6] p-12 text-center">
                <PanelTop size={40} className="mx-auto text-[#C9B8A6] mb-3" />
                <p className="text-[#4A4A4A] font-medium">No banners yet</p>
                <p className="text-[#8B7355] text-sm mt-1">Click &quot;Add Banner&quot; to upload your first promotional banner image.</p>
              </div>
            )}
            {(config.banners ?? []).map((banner, i) => (
              <div key={banner.id} className="bg-white rounded-2xl border border-[#EAEAEA] p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-outfit font-bold text-lg text-[#1A1A1A]">Banner {i + 1}</h3>
                  <button onClick={() => removeBanner(i)} className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
                <ImageUploader
                  currentUrl={banner.image}
                  onUpdate={(url) => updateBannerImage(i, url)}
                  label="Banner Image"
                />
              </div>
            ))}
          </div>
        )}

        {/* Hero Tab */}
        {activeTab === "hero" && (
          <div className="space-y-6">
            <div>
              <h2 className="font-outfit font-bold text-2xl text-[#1A1A1A] mb-2">Hero Section</h2>
              <p className="text-[#4A4A4A] text-sm">The main hero image displayed next to the headline.</p>
            </div>
            <ImageUploader
              currentUrl={config.hero.mainImage}
              onUpdate={updateHeroImage}
              label="Hero Main Image"
            />
          </div>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="font-outfit font-bold text-2xl text-[#1A1A1A] mb-2">Product Cards</h2>
                <p className="text-[#4A4A4A] text-sm">Manage the product collection cards grouped by category.</p>
              </div>
              <button onClick={addProduct} className="px-4 py-2 rounded-xl bg-[#8B7355] text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#C9A84C] transition-colors">
                <Plus size={16} /> New Category
              </button>
            </div>

            {Array.from(new Set(config.products.map(p => p.category))).map(cat => (
              <div key={cat} className="mb-6">
                {/* Category Header */}
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-outfit font-bold text-xl text-[#C9A84C] border-l-4 border-[#C9A84C] pl-3 py-1">{cat}</h3>
                  <button onClick={() => addProductToCategory(cat)} className="px-3 py-1.5 rounded-lg bg-[#C9B8A6]/20 text-[#8B7355] text-sm font-semibold flex items-center gap-2 hover:bg-[#C9B8A6]/40 transition-colors">
                    <Plus size={14} /> Add to {cat}
                  </button>
                </div>

                {/* Product List */}
                <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden divide-y divide-[#EAEAEA]">
                  {config.products.map((prod, i) => {
                    if (prod.category !== cat) return null;
                    const isExpanded = expandedProduct === i;
                    return (
                      <div key={prod.id}>
                        {/* Compact Product Title Row */}
                        <div
                          className={`flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-[#FAFAFA] transition-colors ${isExpanded ? "bg-[#FAFAFA]" : ""}`}
                          onClick={() => setExpandedProduct(isExpanded ? null : i)}
                        >
                          <div className="flex items-center gap-3">
                            <ChevronDown
                              size={16}
                              className={`text-[#8B7355] transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                            />
                            {prod.image && (
                              <img src={prod.image} alt={prod.title} className="w-8 h-8 rounded-lg object-cover border border-[#EAEAEA]" />
                            )}
                            <span className="font-outfit font-semibold text-sm text-[#1A1A1A]">{prod.title || "Untitled"}</span>
                            {prod.desc && (
                              <span className="text-xs text-[#8B7355] truncate max-w-[200px] hidden sm:inline">— {prod.desc}</span>
                            )}
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); removeProduct(i); }}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        {/* Expanded Product Details */}
                        {isExpanded && (
                          <div className="px-4 pb-4 pt-2 bg-[#FAFAFA] border-t border-[#EAEAEA] space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Category</label>
                                <input
                                  value={prod.category}
                                  onChange={(e) => updateProductField(i, "category", e.target.value)}
                                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#C9B8A6] text-xs text-[#1A1A1A] bg-white focus:outline-none focus:border-[#C9A84C]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Title</label>
                                <input
                                  value={prod.title}
                                  onChange={(e) => updateProductField(i, "title", e.target.value)}
                                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#C9B8A6] text-xs text-[#1A1A1A] bg-white focus:outline-none focus:border-[#C9A84C]"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Description</label>
                              <textarea
                                value={prod.desc}
                                onChange={(e) => updateProductField(i, "desc", e.target.value)}
                                rows={2}
                                className="w-full px-2.5 py-1.5 rounded-lg border border-[#C9B8A6] text-xs text-[#1A1A1A] bg-white focus:outline-none focus:border-[#C9A84C] resize-none"
                              />
                            </div>
                            <ImageUploader
                              currentUrl={prod.image}
                              onUpdate={(url) => updateProductImage(i, url)}
                              label="Product Image"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Manufacturing Tab */}
        {activeTab === "manufacturing" && (
          <div className="space-y-6">
            <div>
              <h2 className="font-outfit font-bold text-2xl text-[#1A1A1A] mb-2">Manufacturing Section</h2>
              <p className="text-[#4A4A4A] text-sm">The factory/workshop image shown in the manufacturing section.</p>
            </div>
            <ImageUploader
              currentUrl={config.manufacturing.image}
              onUpdate={updateManufacturingImage}
              label="Manufacturing Image"
            />
          </div>
        )}

        {/* Parallax Tab */}
        {activeTab === "parallax" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-outfit font-bold text-2xl text-[#1A1A1A] mb-2">Parallax Background Images</h2>
                <p className="text-[#4A4A4A] text-sm">These float in the background and move as the user scrolls.</p>
              </div>
              <button onClick={addParallax} className="px-4 py-2 rounded-xl bg-[#C9A84C] text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#8B7355] transition-colors">
                <Plus size={16} /> Add Image
              </button>
            </div>
            {config.parallax.map((img, i) => (
              <div key={img.id} className="bg-white rounded-2xl border border-[#EAEAEA] p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-outfit font-bold text-lg text-[#1A1A1A]">Background Image {i + 1}</h3>
                  <button onClick={() => removeParallax(i)} className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Alt Text</label>
                  <input
                    value={img.alt}
                    onChange={(e) => updateParallaxAlt(i, e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C]"
                  />
                </div>
                <ImageUploader
                  currentUrl={img.image}
                  onUpdate={(url) => updateParallaxImage(i, url)}
                  label="Parallax Image"
                />
              </div>
            ))}
          </div>
        )}

        {/* Content Tab */}
        {activeTab === "content" && (
          <div className="space-y-6">
            <div>
              <h2 className="font-outfit font-bold text-2xl text-[#1A1A1A] mb-2">Website Content</h2>
              <p className="text-[#4A4A4A] text-sm">Edit the titles and descriptions found across the site.</p>
            </div>

            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 space-y-6">
              <h3 className="font-outfit font-bold text-lg text-[#C9A84C] border-b border-[#EAEAEA] pb-2">Hero Section</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Hero Title Part 1</label>
                  <input
                    value={config.content?.heroTitle1 || ""}
                    onChange={(e) => updateContentField("heroTitle1", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Hero Title Part 2 (Gold)</label>
                  <input
                    value={config.content?.heroTitle2 || ""}
                    onChange={(e) => updateContentField("heroTitle2", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Hero Description</label>
                <textarea
                  value={config.content?.heroDesc || ""}
                  onChange={(e) => updateContentField("heroDesc", e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C] resize-none"
                />
              </div>

              <h3 className="font-outfit font-bold text-lg text-[#C9A84C] border-b border-[#EAEAEA] pb-2 pt-4">Legacy / About Section</h3>
              <div>
                <label className="block text-xs font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">About Title</label>
                <input
                  value={config.content?.aboutTitle || ""}
                  onChange={(e) => updateContentField("aboutTitle", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">About Description</label>
                <textarea
                  value={config.content?.aboutDesc || ""}
                  onChange={(e) => updateContentField("aboutDesc", e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C] resize-none"
                />
              </div>

              <h3 className="font-outfit font-bold text-lg text-[#C9A84C] border-b border-[#EAEAEA] pb-2 pt-4">Manufacturing Section</h3>
              <div>
                <label className="block text-xs font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Manufacturing Title</label>
                <input
                  value={config.content?.manufacturingTitle || ""}
                  onChange={(e) => updateContentField("manufacturingTitle", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Manufacturing Description</label>
                <textarea
                  value={config.content?.manufacturingDesc || ""}
                  onChange={(e) => updateContentField("manufacturingDesc", e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C] resize-none"
                />
              </div>

              <h3 className="font-outfit font-bold text-lg text-[#C9A84C] border-b border-[#EAEAEA] pb-2 pt-4">Contact Section</h3>
              <div>
                <label className="block text-xs font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Contact Title</label>
                <input
                  value={config.content?.contactTitle || ""}
                  onChange={(e) => updateContentField("contactTitle", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A4A4A] uppercase tracking-wider mb-1">Contact Description</label>
                <textarea
                  value={config.content?.contactDesc || ""}
                  onChange={(e) => updateContentField("contactDesc", e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-[#C9B8A6] text-sm text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C] resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Messages Tab */}
        {activeTab === "messages" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-outfit font-bold text-2xl text-[#1A1A1A] mb-2">Customer Messages</h2>
                <p className="text-[#4A4A4A] text-sm">View messages sent from the "Get in Touch" form.</p>
              </div>
            </div>

            {messagesData.length === 0 ? (
              <div className="bg-white rounded-2xl border-2 border-dashed border-[#C9B8A6] p-12 text-center">
                <MessageSquareText size={40} className="mx-auto text-[#C9B8A6] mb-3" />
                <p className="text-[#4A4A4A] font-medium">No messages yet</p>
                <p className="text-[#8B7355] text-sm mt-1">When customers contact you, they'll appear here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {messagesData.map((msg) => (
                  <div key={msg.id} className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
                    <div className="flex justify-between mb-2">
                      <h3 className="font-bold text-lg text-[#1A1A1A]">{msg.name}</h3>
                      <span className="text-xs text-[#8B7355]">{new Date(msg.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-[#4A4A4A] mb-4">
                      <strong>Phone:</strong> {msg.phone}
                    </p>
                    <div className="p-3 bg-[#FAFAFA] rounded-xl border border-[#EAEAEA] text-sm text-[#1A1A1A] whitespace-pre-wrap">
                      {msg.message}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* Security Tab */}
        {activeTab === "security" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-outfit font-bold text-2xl text-[#1A1A1A] mb-2">Security Settings</h2>
                <p className="text-[#4A4A4A] text-sm">Manage your account security.</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 space-y-4">
              <h3 className="font-outfit font-bold text-lg text-[#1A1A1A]">Two-Factor Authentication (2FA)</h3>
              <p className="text-[#4A4A4A] text-sm mb-4">Add an extra layer of security to your account.</p>
              
              {!qrCodeUrl ? (
                <button
                  onClick={setup2FA}
                  className="px-4 py-2 rounded-xl bg-[#8B7355] text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#C9A84C] transition-colors"
                >
                  <ShieldCheck size={16} /> Enable 2FA
                </button>
              ) : (
                <div className="space-y-4 max-w-sm">
                  <p className="text-sm text-[#4A4A4A]">Scan this QR code with your authenticator app (like Google Authenticator or Authy).</p>
                  <img src={qrCodeUrl} alt="2FA QR Code" className="w-48 h-48 border border-[#EAEAEA] rounded-xl p-2 bg-white" />
                  <input
                    type="text"
                    value={twoFactorSetupToken}
                    onChange={(e) => setTwoFactorSetupToken(e.target.value)}
                    placeholder="Enter 6-digit code to verify"
                    className="w-full px-4 py-3 rounded-xl border border-[#C9B8A6] text-[#1A1A1A] bg-[#FAFAFA] focus:outline-none focus:border-[#C9A84C]"
                  />
                  <button
                    onClick={verifySetup2FA}
                    className="w-full py-3 rounded-xl bg-[#8B7355] text-white font-semibold hover:bg-[#C9A84C] transition-colors"
                  >
                    Verify & Enable
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
