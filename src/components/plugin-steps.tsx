import { PLUGIN } from "@/lib/plugin";
import { PRODUCT } from "@/lib/product";

const N = PRODUCT.name;

/** How a shop owner installs and connects the plugin. Used in Setup and in the docs, so both say the same. */
export function PluginSteps({ className }: { className?: string }) {
  return (
    <ol className={className}>
      {PLUGIN.listing ? (
        <li>
          In WordPress, go to <b>Plugins, Add Plugin</b>. Search for “{N}”, then click <b>Install Now</b> and <b>Activate</b>.
        </li>
      ) : (
        <>
          <li>
            <a href={PLUGIN.zip} download className="font-medium text-blue-700 underline">
              Download the plugin
            </a>{" "}
            (a small zip file). Don’t unzip it.
          </li>
          <li>
            In WordPress, go to <b>Plugins, Add Plugin, Upload Plugin</b>. Choose the file, then click <b>Install Now</b> and <b>Activate Plugin</b>.
          </li>
        </>
      )}
      <li>
        Open <b>{N}</b> in the WordPress menu and click <b>Connect to {N}</b>.
      </li>
      <li>
        {N} opens and shows your shop’s address. Click <b>Connect this shop</b>.
      </li>
    </ol>
  );
}
