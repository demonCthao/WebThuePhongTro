import { useLocationStore } from "app/stores/location.store";
import { MapPin, Filter, X } from "lucide-react";
import { useNavigate } from "react-router";

interface SearchBarProps {
  onFilterClick?: () => void;
  onFilterPlaceClick?: () => void;
  onFilterProvince: () => void;
}

export default function SearchBar({
  onFilterClick,
  onFilterPlaceClick,
  onFilterProvince,
}: SearchBarProps) {
  const navigate = useNavigate();
  const { location, setLocation } = useLocationStore();
  const locationValue = [location?.wardFullName, location?.provinceFullName]
    .filter(Boolean)
    .join(", ");

  const onClearLocation = () => {
    setLocation(null);
    navigate("");
  };

  return (
    <div className="flex items-center gap-1.5">
      <label
        className="flex h-9 w-[238px] items-center gap-2 rounded-full bg-[#eef1f4] px-3.5 text-neutral-500"
        onClick={onFilterPlaceClick}
      >
        <MapPin size={16} />
        <div className="flex min-w-0 flex-1 items-center">
          <input
            type="text"
            placeholder="Tìm theo khu vực"
            className="min-w-0 flex-1 bg-transparent text-neutral-900 outline-none placeholder:text-neutral-500 cursor-pointer"
            onClick={onFilterProvince}
            value={locationValue}
            readOnly
          />

          {locationValue && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                // Xóa khu vực
                onClearLocation();
              }}
              className="ml-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              aria-label="Xóa khu vực"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </label>
      <button
        type="button"
        onClick={onFilterClick}
        className="flex h-[34px] items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3.5 hover:bg-neutral-50 cursor-pointer"
      >
        <Filter size={14} />
        <span>Bộ lọc</span>
      </button>
    </div>
  );
}
