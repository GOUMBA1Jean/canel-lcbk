"use client";
 
import { useState, useEffect } from "react";
import Image from "next/image";
import { supabase } from "../lib/supabase";
 
type Responsable = {
  id: string;
  nom: string;
  fonction: string;
  periode: string | null;
  temoignage: string | null;
  photo_url: string | null;
};
 
function Portrait({ r }: { r: Responsable }) {
  if (r.photo_url) {
    return (
      <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#D5C9B8] shrink-0">
        <Image src={r.photo_url} alt={r.nom} width={96} height={96} sizes="96px" className="object-cover w-full h-full" />
      </div>
    );
  }
  return (
    <div className="w-24 h-24 rounded-full bg-[#1E5A8E] text-[#A8CBE8] flex items-center justify-center font-serif text-3xl shrink-0">
      {r.nom.charAt(0)}
    </div>
  );
}
 
export default function Direction() {
  const [liste, setListe] = useState<Responsable[]>([]);
  const [chargement, setChargement] = useState(true);
 
  useEffect(() => {
    supabase
      .from("responsables_ecole")
      .select("id, nom, fonction, periode, temoignage, photo_url")
      .order("ordre")
      .then(({ data }) => {
        setListe(data || []);
        setChargement(false);
      });
  }, []);
 
  return (
    <>
      <section className="bg-[#1E5A8E] text-white py-16">
        <div className="max-w-[820px] mx-auto px-5 md:px-8">
          <div className="font-mono text-[13px] tracking-wide uppercase text-[#A8CBE8] mb-4">
            Lycée Collège la Bénédiction de Kyabé
          </div>
          <h1 className="font-serif text-4xl md:text-5xl mb-4">Ceux qui ont dirigé l&apos;école</h1>
          <p className="text-[#D0E4F2] max-w-[560px] leading-relaxed">
            Les responsables qui se sont succédé à la tête de l&apos;établissement, et ce qu&apos;ils souhaitent transmettre.
          </p>
        </div>
      </section>
 
      <section className="py-14 bg-[#F5F0E8]">
        <div className="max-w-[820px] mx-auto px-5 md:px-8">
          {chargement ? (
            <div className="text-center py-16 text-[#6B6B6B]">Chargement...</div>
          ) : liste.length === 0 ? (
            <div className="text-center py-16 text-[#6B6B6B]">
              Les responsables seront présentés ici très bientôt.
            </div>
          ) : (
            <div className="flex flex-col gap-px bg-[#D5C9B8] border border-[#D5C9B8]">
              {liste.map((r) => (
                <article key={r.id} className="bg-white p-6 md:p-8 flex flex-col sm:flex-row gap-5 sm:gap-7">
                  <Portrait r={r} />
                  <div className="flex-1">
                    <h2 className="font-serif text-[22px] text-[#1E5A8E]">{r.nom}</h2>
                    <p className="text-[14px] text-[#54534c] mt-0.5">{r.fonction}</p>
                    {r.periode && (
                      <p className="font-mono text-[12px] text-[#B5966E] mt-1">{r.periode}</p>
                    )}
                    {r.temoignage && (
                      <blockquote className="mt-4 border-l-2 border-[#B5966E] pl-4 text-[15px] leading-relaxed text-[#54534c] italic">
                        {r.temoignage}
                      </blockquote>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
 