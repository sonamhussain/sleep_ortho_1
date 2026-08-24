import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  BRANDS,
  FEATURES,
  FIRMNESS,
  SIZES,
  SLEEP_POSITIONS,
  TYPES,
  formatINR,
} from "@/data/products";

export type FilterState = {
  sizes: string[];
  types: string[];
  firmness: string[];
  positions: string[];
  features: string[];
  brands: string[];
  price: [number, number];
};

export const PRICE_MIN = 15000;
export const PRICE_MAX = 135000;

export const emptyFilters = (): FilterState => ({
  sizes: [],
  types: [],
  firmness: [],
  positions: [],
  features: [],
  brands: [],
  price: [PRICE_MIN, PRICE_MAX],
});

export const PRICE_BANDS: { label: string; range: [number, number] }[] = [
  { label: "Under ₹25,000", range: [PRICE_MIN, 25000] },
  { label: "₹25,000–₹50,000", range: [25000, 50000] },
  { label: "₹50,000–₹75,000", range: [50000, 75000] },
  { label: "₹75,000+", range: [75000, PRICE_MAX] },
];

type Key = Exclude<keyof FilterState, "price">;

function Group({
  title,
  options,
  selected,
  onToggle,
  value,
}: {
  title: string;
  options: readonly string[];
  selected: string[];
  onToggle: (key: Key, option: string) => void;
  value: Key;
}) {
  return (
    <AccordionItem value={value} className="border-border">
      <AccordionTrigger className="py-4 text-[0.72rem] tracking-[0.18em] uppercase hover:no-underline">
        {title}
      </AccordionTrigger>
      <AccordionContent className="pb-5">
        <ul className="space-y-3">
          {options.map((option) => {
            const id = `${value}-${option.replace(/\s+/g, "-").toLowerCase()}`;
            return (
              <li key={option} className="flex items-center gap-3">
                <Checkbox
                  id={id}
                  checked={selected.includes(option)}
                  onCheckedChange={() => onToggle(value, option)}
                />
                <label htmlFor={id} className="cursor-pointer text-sm text-muted-foreground">
                  {option}
                </label>
              </li>
            );
          })}
        </ul>
      </AccordionContent>
    </AccordionItem>
  );
}

export function FilterPanel({
  filters,
  onToggle,
  onPrice,
  onClear,
}: {
  filters: FilterState;
  onToggle: (key: Key, option: string) => void;
  onPrice: (range: [number, number]) => void;
  onClear: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between border-b border-border pb-4">
        <h2 className="eyebrow">Filter by</h2>
        <button
          type="button"
          onClick={onClear}
          className="link-underline text-xs text-muted-foreground hover:text-foreground"
        >
          Clear all
        </button>
      </div>

      <Accordion
        type="multiple"
        defaultValue={["sizes", "types", "firmness", "price"]}
        className="w-full"
      >
        <Group
          title="Mattress Size"
          value="sizes"
          options={SIZES}
          selected={filters.sizes}
          onToggle={onToggle}
        />
        <Group
          title="Mattress Type"
          value="types"
          options={TYPES}
          selected={filters.types}
          onToggle={onToggle}
        />
        <Group
          title="Firmness"
          value="firmness"
          options={FIRMNESS}
          selected={filters.firmness}
          onToggle={onToggle}
        />

        <AccordionItem value="price" className="border-border">
          <AccordionTrigger className="py-4 text-[0.72rem] tracking-[0.18em] uppercase hover:no-underline">
            Price
          </AccordionTrigger>
          <AccordionContent className="pb-6">
            <ul className="space-y-3">
              {PRICE_BANDS.map((band) => {
                const active =
                  filters.price[0] === band.range[0] && filters.price[1] === band.range[1];
                return (
                  <li key={band.label}>
                    <button
                      type="button"
                      onClick={() => onPrice(active ? [PRICE_MIN, PRICE_MAX] : band.range)}
                      aria-pressed={active}
                      className={`text-sm transition-colors ${active ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      {band.label}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6">
              <Slider
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={1000}
                value={filters.price}
                onValueChange={(v) => onPrice([v[0]!, v[1]!])}
                aria-label="Price range"
              />
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>{formatINR(filters.price[0])}</span>
                <span>{formatINR(filters.price[1])}</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <Group
          title="Sleep Position"
          value="positions"
          options={SLEEP_POSITIONS}
          selected={filters.positions}
          onToggle={onToggle}
        />
        <Group
          title="Features"
          value="features"
          options={FEATURES}
          selected={filters.features}
          onToggle={onToggle}
        />
        <Group
          title="Brand"
          value="brands"
          options={BRANDS}
          selected={filters.brands}
          onToggle={onToggle}
        />
      </Accordion>
    </div>
  );
}
