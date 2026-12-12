"use client";
 
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
 
type Responsable = {
  id: string;
  nom: string;
  fonction: string;
  periode: string | null;
  temoignage: string | null;
  ordre: number;
  photo_url: string | null;
};
 
const VIDE = { nom: "", fonction: "", periode: "", temoignage: "", ordre: 0 };
 
export default function OngletResponsables() {
  const [liste, setListe] = useState<Responsable[]>([]);
  const [chargement, setChargement] = useState(true);
  const [modal, setModal] = useState<"" | "ajouter" | "modifier" | "supprimer">("");
  const [selection, setSelection] = useState<Responsable | null>(null);
  const [form, setForm] = useState(VIDE);
  const [photo, setPhoto] = useState<File | null>(null);
  const [envoi, setEnvoi] = useState<"idle" | "chargement" | "succes" | "erreur">("idle");
 
  async function charger() {
    const { data } = await supabase.from("responsables_ecole").select("*").order("ordre");
    setListe(data || []);
    setChargement(false);
  }
 
  useEffect(() => { charger(); }, []);
 
  function ouvrir(type: "ajouter" | "modifier" | "supprimer", r?: Responsable) {
    setSelection(r ?? null);
    setPhoto(null);
    setEnvoi("idle");
    if (type === "ajouter") {
      setForm({ ...VIDE, ordre: liste.length + 1 });
    } else if (r) {
      setForm({ nom: r.nom, fonction: r.fonction, periode: r.periode ?? "", temoignage: r.temoignage ?? "", ordre: r.ordre });
    }
    setModal(type);
  }
 
  function fermer() {
    setModal("");
    setSelection(null);
    setPhoto(null);
  }
 
  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi("chargement");
 
    let photo_url = selection?.photo_url ?? null;
    if (photo) {
      const ext = photo.name.split(".").pop();
      const chemin = `responsables/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("photos").upload(chemin, photo);
      if (upErr) { setEnvoi("erreur"); return; }
      photo_url = supabase.storage.from("photos").getPublicUrl(chemin).data.publicUrl;
    }
 
    const donnees = { ...form, photo_url };
    const { error } =
      modal === "modifier" && selection
        ? await supabase.from("responsables_ecole").update(donnees).eq("id", selection.id)
        : await supabase.from("responsables_ecole").insert([donnees]);
 
    if (error) { setEnvoi("erreur"); return; }
    setEnvoi("succes");
    setPhoto(null);
    charger();
  }
 
  async function supprimer() {
    if (!selection) return;
    setEnvoi("chargement");
    const { error } = await supabase.from("responsables_ecole").delete().eq("id", selection.id);
    if (error) { setEnvoi("erreur"); return; }
    fermer();
    charger();
  }
 
  const champ = "w-full border border-[#D5C9B8] bg-white rounded-sm px-4 py-2.5 text-sm focus:outline-none focus:border-[#1E5A8E]";
 
  return (
    <div>
      <div className="flex justify-between items-baseline mb-4 flex-wrap gap-2">
        <h2 className="font-serif text-xl text-[#1E5A8E]">Anciens responsables de l&apos;école</h2>
        <button
          onClick={() => ouvrir("ajouter")}
          className="bg-[#1E5A8E] text-white text-sm font-medium px-4 py-2 rounded-sm min-h-[44px]"
        >
          + Ajouter
        </button>
      </div>
 
      {chargement ? (
        <div className="text-center py-12 text-[#6B6B6B]">Chargement...</div>
      ) : (
        <div className="flex flex-col gap-px bg-[#D5C9B8] border border-[#D5C9B8]">
          {liste.length === 0 && <div className="bg-[#FAFAF8] p-6 text-[#6B6B6B]">Aucun responsable enregistré.</div>}
          {liste.map((r) => (
            <div key={r.id} className="bg-[#FAFAF8] p-5">
              <h4 className="text-[15px] font-semibold text-[#1E5A8E]">{r.nom}</h4>
              <p className="text-[13px] text-[#6B6B6B]">
                {r.fonction}
                {r.periode ? ` · ${r.periode}` : ""} · Ordre : {r.ordre}
              </p>
              {r.temoignage && <p className="text-[12px] text-[#9a9a9a] mt-1 line-clamp-2">{r.temoignage}</p>}
              <div className="flex gap-2 mt-3">
                <button onClick={() => ouvrir("modifier", r)} className="bg-[#1E5A8E] text-white text-[12px] px-3 py-1.5 rounded-sm min-h-[36px]">
                  Modifier
                </button>
                <button onClick={() => ouvrir("supprimer", r)} className="bg-red-600 text-white text-[12px] px-3 py-1.5 rounded-sm min-h-[36px]">
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
 
      {(modal === "ajouter" || modal === "modifier") && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-30 p-6" onClick={fermer}>
          <div className="bg-[#FAFAF8] rounded max-w-lg w-full p-8 border border-[#D5C9B8] max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-2xl text-[#1E5A8E] mb-6">
              {modal === "ajouter" ? "Ajouter un responsable" : "Modifier le responsable"}
            </h3>
            {envoi === "succes" ? (
              <div>
                <p className="text-green-600 font-medium mb-4">✓ Enregistré avec succès.</p>
                <button onClick={fermer} className="bg-[#1E5A8E] text-white text-sm font-medium px-5 py-2.5 rounded-sm">Fermer</button>
              </div>
            ) : (
              <form onSubmit={enregistrer} className="flex flex-col gap-4">
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-[#1E5A8E] mb-1">Nom complet</label>
                    <input type="text" required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className={champ} />
                  </div>
                  <div className="w-24">
                    <label className="block text-sm font-medium text-[#1E5A8E] mb-1">Ordre</label>
                    <input type="number" value={form.ordre} onChange={(e) => setForm({ ...form, ordre: Number(e.target.value) || 0 })} className={champ} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E5A8E] mb-1">Fonction</label>
                  <input type="text" required value={form.fonction} onChange={(e) => setForm({ ...form, fonction: e.target.value })}
                    placeholder="ex : Directeur" className={champ} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E5A8E] mb-1">Période</label>
                  <input type="text" value={form.periode} onChange={(e) => setForm({ ...form, periode: e.target.value })}
                    placeholder="ex : 2009 – 2014" className={champ} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E5A8E] mb-1">Témoignage</label>
                  <textarea rows={5} value={form.temoignage} onChange={(e) => setForm({ ...form, temoignage: e.target.value })}
                    placeholder="Le message de ce responsable..." className={champ + " resize-none"} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E5A8E] mb-1">
                    Photo <span className="font-normal text-[#9a9a9a]">(JPG, PNG, optionnel)</span>
                  </label>
                  <input type="file" accept=".jpg,.jpeg,.png" onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                    className="w-full text-sm text-[#6B6B6B] file:mr-3 file:py-1.5 file:px-4 file:rounded-sm file:border-0 file:text-sm file:bg-[#1E5A8E] file:text-white cursor-pointer" />
                  {photo && <p className="text-[12px] text-[#6B6B6B] mt-1">📷 {photo.name}</p>}
                  {!photo && selection?.photo_url && <p className="text-[12px] text-[#9a9a9a] mt-1">Photo actuelle déjà enregistrée</p>}
                </div>
                {envoi === "erreur" && <p className="text-red-600 text-sm">Une erreur s&apos;est produite. Réessayez.</p>}
                <div className="flex gap-3 mt-2">
                  <button type="submit" disabled={envoi === "chargement"}
                    className="bg-[#1E5A8E] text-white text-sm font-medium px-5 py-2.5 rounded-sm disabled:opacity-60 min-h-[44px]">
                    {envoi === "chargement" ? "Enregistrement..." : "Enregistrer"}
                  </button>
                  <button type="button" onClick={fermer} className="text-sm text-[#6B6B6B] px-4 py-2.5">Annuler</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
 
      {modal === "supprimer" && selection && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-30 p-6" onClick={fermer}>
          <div className="bg-[#FAFAF8] rounded max-w-sm w-full p-8 border border-[#D5C9B8]" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-xl text-[#1E5A8E] mb-2">Supprimer ce responsable ?</h3>
            <p className="text-[13.5px] text-[#6B6B6B] mb-6"><strong>{selection.nom}</strong> sera retiré définitivement.</p>
            {envoi === "erreur" && <p className="text-red-600 text-sm mb-4">Une erreur s&apos;est produite.</p>}
            <div className="flex gap-3">
              <button onClick={supprimer} disabled={envoi === "chargement"}
                className="bg-red-600 text-white text-sm font-medium px-5 py-2.5 rounded-sm disabled:opacity-60 min-h-[44px]">
                {envoi === "chargement" ? "Suppression..." : "Confirmer"}
              </button>
              <button onClick={fermer} className="text-sm text-[#6B6B6B] px-4 py-2.5">Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
 