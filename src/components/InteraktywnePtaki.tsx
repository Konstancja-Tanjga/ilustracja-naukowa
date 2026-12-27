"use client";

import { useState } from "react";
import { GATUNKI, type Pioro } from "@/lib/ptaki";
import { SegmentedControl, Slider, Switch } from "./ds";
import { Tekst } from "./rysunek";
import { Ptak, Skrzydlo } from "./SchematyPtaki";

type Rodzaj = keyof typeof GATUNKI;

const CECHY: Record<Rodzaj, string> = {
  pustulka: "długi ogon, skrzydła go nie sięgają",
  sokol: "krótszy ogon, skrzydła do jego końca",
  myszolow: "krępy, szeroka głowa, krótki ogon",
  plomykowka: "wielka głowa, długie nogi, skrzydła za ogon",
};

/** Four raptors from the same two ovals: only the proportions change. */
export function BudowaPtaka() {
  const [rodzaj, setRodzaj] = useState<Rodzaj>("pustulka");
  const [postawa, setPostawa] = useState(64);
  const [owale, setOwale] = useState(true);
  const g = GATUNKI[rodzaj];
  return (
    <div className="interaktywny">
      <svg
        viewBox="0 0 640 300"
        role="img"
        aria-label={`${g.nazwa}, ${CECHY[rodzaj]}, postawa ${postawa} stopni.`}
        className="sch--papier"
      >
        <Ptak
          g={g}
          x={250}
          y={postawa > 25 ? 130 : 150}
          L={120}
          postawa={postawa}
          owale={owale}
          upierzenie={
            owale ? "szkic" : rodzaj === "pustulka" ? "samiec" : "samica"
          }
        />
        <Tekst x={500} y={70} klasa="sch__tekst--duzy">
          {g.nazwa}
        </Tekst>
        <text
          x={500}
          y={92}
          textAnchor="middle"
          className="sch__tekst sch__tekst--kursywa"
        >
          {g.lacina}
        </text>
        {CECHY[rodzaj].split(", ").map((c, i) => (
          <Tekst key={c} x={500} y={124 + i * 20}>
            {c}
          </Tekst>
        ))}
      </svg>
      <div className="interaktywny__sterowanie">
        <div style={{ gridColumn: "1 / -1" }}>
          <SegmentedControl
            legend="Gatunek"
            options={[
              { value: "pustulka", label: "Pustułka" },
              { value: "sokol", label: "Sokół" },
              { value: "myszolow", label: "Myszołów" },
              { value: "plomykowka", label: "Płomykówka" },
            ]}
            value={rodzaj}
            onChange={(v) => setRodzaj(v as Rodzaj)}
            size="sm"
          />
        </div>
        <Slider
          label="Postawa"
          min={0}
          max={75}
          step={1}
          value={postawa}
          onChange={setPostawa}
          formatValue={(v) => (v < 20 ? "w locie" : `${v}°`)}
        />
        <Switch label="Owale" checked={owale} onChange={setOwale} />
      </div>
    </div>
  );
}

type Grupa = "wszystkie" | Pioro["grupa"];

const OPIS_GRUPY: Record<Grupa, string> = {
  wszystkie: "rozłóż skrzydło i patrz, co się przesuwa",
  lotki1: "10 lotek I rzędu, rozkładają się w wachlarz",
  lotki2: "lotki II rzędu, wzdłuż przedramienia",
  pokrywy: "pokrywy, krótkie, kryją nasady lotek",
};

/** Fold and spread a wing; light one group of feathers at a time. */
export function SkrzydloRozklad() {
  const [otwarcie, setOtwarcie] = useState(80);
  const [grupa, setGrupa] = useState<Grupa>("wszystkie");
  return (
    <div className="interaktywny">
      <svg
        viewBox="0 0 640 300"
        role="img"
        aria-label={`Skrzydło otwarte w ${otwarcie} procentach. ${OPIS_GRUPY[grupa]}.`}
        className="sch--papier"
      >
        <Skrzydlo
          x={30}
          y={50}
          dl={440}
          otwarcie={otwarcie / 100}
          wyroznij={grupa === "wszystkie" ? undefined : grupa}
        />
        <Tekst x={558} y={70} klasa="sch__tekst--duzy">
          {otwarcie < 20 ? "złożone" : otwarcie > 80 ? "rozłożone" : "w ruchu"}
        </Tekst>
        {OPIS_GRUPY[grupa].split(", ").map((c, i) => (
          <Tekst key={c} x={558} y={98 + i * 20}>
            {c}
          </Tekst>
        ))}
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider
          label="Rozłożenie"
          min={0}
          max={100}
          step={1}
          value={otwarcie}
          onChange={setOtwarcie}
          formatValue={(v) => `${v}%`}
        />
        <div style={{ gridColumn: "1 / -1" }}>
          <SegmentedControl
            legend="Pióra"
            options={[
              { value: "wszystkie", label: "Wszystkie" },
              { value: "lotki1", label: "Lotki I" },
              { value: "lotki2", label: "Lotki II" },
              { value: "pokrywy", label: "Pokrywy" },
            ]}
            value={grupa}
            onChange={(v) => setGrupa(v as Grupa)}
            size="sm"
          />
        </div>
      </div>
    </div>
  );
}
