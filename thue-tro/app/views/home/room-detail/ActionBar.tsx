import { useEffect, useState, type ReactNode } from "react";
import { Heart, Share2, TriangleAlert } from "lucide-react";
import ReportDialog from "./ReportDialog";
import { useMutationRequest } from "app/hooks/useMutation";
import { useNotificationStore } from "app/stores/notification.store";
import { getSession } from "app/helper/auth-storage";
import type { RoomLikes } from "app/types/prisma-models";
import { useFetch } from "app/hooks/useFetch";

interface ActionBarProps {
  title: string;
  listingCode: string;
}

interface ActionButtonProps {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  pressed?: boolean;
}

function ActionButton({ icon, label, onClick, pressed }: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className="flex items-center gap-2 text-[15px] text-neutral-900 transition-colors hover:text-[#f4511e]"
    >
      {icon}
      {label}
    </button>
  );
}

// Lưu tin | Chia sẻ | Báo xấu
export default function ActionBar({ title, listingCode }: ActionBarProps) {
  const notification = useNotificationStore();
  const authenSession = getSession();
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const { data } =
    useFetch<RoomLikes>({
      url: `room-likes/checkLike/${authenSession?.user?.id}/${listingCode}`,
      key: ["checkLike", authenSession?.user?.id ?? ""],
    });

  const { mutate } = useMutationRequest({
    key: ["room-likes"],
    url: `room-likes`,
    method: "post",
    options: {
      onSuccess: async () => {
        notification.updateState({
          message: "Lưu thành công thành công",
          type: "success",
          open: true,
        });
        setSaved(true);
      },

      onError: () => {
        notification.updateState({
          message: "Lưu thành công thất bại",
          type: "error",
          open: true,
        });
      },
    },
  });

  const { mutate: mutateDelete } = useMutationRequest({
    key: ["room-likes-delete"],
    url: `room-likes/${authenSession?.user?.id}/${listingCode}`,
    method: "delete",
    options: {
      onSuccess: async () => {
        notification.updateState({
          message: "Xóa thành công",
          type: "success",
          open: true,
        });

        setSaved(false);
      },

      onError: () => {
        notification.updateState({
          message: "Xóa thất bại",
          type: "error",
          open: true,
        });
      },
    },
  });

  useEffect(() => {
    if (data?.created_at) {
      setSaved(true)
    }
  }, [data])
  

  const likeRoom = () => {
    if (saved) {
      mutateDelete();
    } else {
      mutate({
        user_id: Number(authenSession?.user?.id),
        room_id: Number(listingCode),
      });
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url }); // điện thoại: mở bảng chia sẻ của hệ điều hành
        return;
      }
      await navigator.clipboard.writeText(url); // máy tính: sao chép liên kết
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // người dùng huỷ chia sẻ hoặc trình duyệt chặn clipboard
    }
  };

  return (
    <>
      <div className="flex items-center justify-around">
        <ActionButton
          icon={
            <Heart
              size={20}
              fill={saved ? "#f4511e" : "none"}
              className={saved ? "text-[#f4511e]" : ""}
            />
          }
          label={saved ? "Đã lưu" : "Lưu tin"}
          pressed={saved}
          onClick={likeRoom}
        />
        <ActionButton
          icon={<Share2 size={20} />}
          label={copied ? "Đã sao chép" : "Chia sẻ"}
          onClick={handleShare}
        />
        <ActionButton
          icon={<TriangleAlert size={20} />}
          label="Báo xấu"
          onClick={() => setReportOpen(true)}
        />
      </div>

      <ReportDialog
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        listingCode={listingCode}
      />
    </>
  );
}
