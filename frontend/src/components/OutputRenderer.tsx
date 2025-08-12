type Out =
  | { type: "stream"; name: "stdout" | "stderr"; text: string }
  | { type: "display_data" | "execute_result"; mime: string; data: any }
  | { type: "error"; ename: string; evalue: string; traceback: string[] };

function JsonMiniApp({ data }: { data: any }) {
  // Expect schema like:
  // { ui: "form", title: "Demo", fields: [{name,type,label}], submit: { action: "execute", code: "print(${name})", cellType: "code"} }
  if (data?.ui === "form") {
    return <FormMiniApp schema={data} />;
  }
  return <pre className="text-xs overflow-auto">{JSON.stringify(data, null, 2)}</pre>;
}

function FormMiniApp({ schema }: { schema: any }) {
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert("This is a demo form surface. Wire it to call /execute with templated code.");
    // In a real app: read fields, template schema.submit.code, call executeCell(...)
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="font-semibold">{schema.title || "Form"}</div>
      {Array.isArray(schema.fields) &&
        schema.fields.map((f: any) => (
          <label key={f.name} className="block text-sm">
            {f.label || f.name}
            <input
              name={f.name}
              type={f.type || "text"}
              className="mt-1 w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-card-light dark:bg-card-dark px-3 py-2"
            />
          </label>
        ))}
      <button className="px-3 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black">
        {schema.submit?.label || "Run"}
      </button>
    </form>
  );
}

export default function OutputRenderer({ outputs }: { outputs: Out[] }) {
  if (!outputs?.length) return null;
  return (
    <div className="mt-3 space-y-2">
      {outputs.map((o, i) => {
        if (o.type === "stream") {
          return (
            <pre
              key={i}
              className={`text-sm rounded-xl p-3 overflow-auto ${
                o.name === "stderr"
                  ? "bg-red-50 dark:bg-red-950/30"
                  : "bg-gray-50 dark:bg-gray-900"
              }`}
            >
              {o.text}
            </pre>
          );
        }
        if (o.type === "error") {
          return (
            <div key={i} className="rounded-xl p-3 bg-red-100 dark:bg-red-950/40 text-sm">
              <div className="font-semibold">{o.ename}: {o.evalue}</div>
              <pre className="overflow-auto">{o.traceback.join("\n")}</pre>
            </div>
          );
        }
        if (o.type === "display_data" || o.type === "execute_result") {
          if (o.mime === "text/html") {
            return (
              <div key={i} className="rounded-xl p-3 bg-card-light dark:bg-card-dark shadow-soft">
                <div dangerouslySetInnerHTML={{ __html: o.data }} />
              </div>
            );
          }
          if (o.mime === "image/png") {
            return (
              <img
                key={i}
                className="rounded-xl shadow-soft"
                src={`data:image/png;base64,${o.data}`}
                alt="png output"
              />
            );
          }
          if (o.mime === "application/vnd.nbclone+json" || o.mime === "application/json") {
            return (
              <div key={i} className="rounded-xl p-3 bg-card-light dark:bg-card-dark shadow-soft">
                <JsonMiniApp data={o.data} />
              </div>
            );
          }
          // fallback
          return (
            <pre key={i} className="text-sm rounded-xl p-3 bg-gray-50 dark:bg-gray-900 overflow-auto">
              {typeof o.data === "string" ? o.data : JSON.stringify(o.data, null, 2)}
            </pre>
          );
        }
        return null;
      })}
    </div>
  );
}