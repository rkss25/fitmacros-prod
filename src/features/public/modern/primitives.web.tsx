import {
  createContext,
  useContext,
  useId,
  type HTMLAttributes,
  type PropsWithChildren,
  type TableHTMLAttributes,
  type ThHTMLAttributes,
  type TdHTMLAttributes,
} from "react";

// Public-web primitives. Expo Router remains the sole application router.
const TabsContext = createContext({
  value: "",
  onValueChange: (_value: string) => {},
  id: "",
});
export function Tabs({
  value,
  onValueChange,
  children,
}: PropsWithChildren<{
  value: string;
  onValueChange: (value: string) => void;
}>) {
  const id = useId();
  return (
    <TabsContext.Provider value={{ value, onValueChange, id }}>
      <div>{children}</div>
    </TabsContext.Provider>
  );
}
export function TabsList({
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} role="tablist">
      {children}
    </div>
  );
}
export function TabsTrigger({
  value,
  children,
}: PropsWithChildren<{ value: string }>) {
  const tabs = useContext(TabsContext);
  const active = value === tabs.value;
  return (
    <button
      type="button"
      role="tab"
      id={`${tabs.id}-tab-${value}`}
      aria-controls={`${tabs.id}-panel-${value}`}
      aria-selected={active}
      tabIndex={active ? 0 : -1}
      data-state={active ? "active" : "inactive"}
      onClick={() => tabs.onValueChange(value)}
      onKeyDown={(e) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
        const buttons = Array.from(
          e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>(
            '[role="tab"]',
          ),
        );
        const index = buttons.indexOf(e.currentTarget);
        const next =
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? buttons.length - 1
              : (index + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) %
                buttons.length;
        e.preventDefault();
        buttons[next].focus();
        buttons[next].click();
      }}
    >
      {children}
    </button>
  );
}
export function TabsContent({
  value,
  children,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement> & { value: string }>) {
  const tabs = useContext(TabsContext);
  return (
    <div
      {...props}
      role="tabpanel"
      id={`${tabs.id}-panel-${value}`}
      aria-labelledby={`${tabs.id}-tab-${value}`}
      hidden={tabs.value !== value}
      tabIndex={0}
    >
      {tabs.value === value ? children : null}
    </div>
  );
}
export function Table(props: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div data-slot="table-container">
      <table {...props} />
    </div>
  );
}
export function TableHeader(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead {...props} />;
}
export function TableBody(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody {...props} />;
}
export function TableRow(props: HTMLAttributes<HTMLTableRowElement>) {
  return <tr {...props} />;
}
export function TableHead(props: ThHTMLAttributes<HTMLTableCellElement>) {
  return <th scope="col" {...props} />;
}
export function TableCell(props: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td {...props} />;
}
