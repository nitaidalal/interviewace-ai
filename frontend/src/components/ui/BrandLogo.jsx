import { APP_NAME } from "../../utils/constants.js";

const BrandLogo = ({ iconOnly = false, className = "" }) => (
  <svg
    viewBox={iconOnly ? "20 430 380 380" : "20 430 1220 380"}
    className={className}
    role="img"
    aria-label={APP_NAME}
  >
    {/* Show the artwork without the empty space in the original PNG. */}
    <image href="/logo.png" width="1280" height="1280" />
  </svg>
);

export default BrandLogo;
