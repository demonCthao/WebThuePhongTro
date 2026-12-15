import Loading from "app/components/common/Loading";
import { getSession } from "app/helper/auth-storage";
import { useFetch } from "app/hooks/useFetch";
import { ArrowRight, ClipboardClock, Heart, Plus } from "lucide-react";
import { Link } from "react-router";
import ListingGridCard from "./ListingGridCard";
import type {
    RoomLike,
    RoomLikeList,
    ViewingAppointments,
} from "app/types/prisma-models";
import ViewingAppointmentCard from "./ViewingAppointmentCard";
import { useState } from "react";
import DeleteConfirmModal from "app/components/layout/admin/DeleteConfirmModal";
import { useNotificationStore } from "app/stores/notification.store";
import { useMutationRequest } from "app/hooks/useMutation";

export default function SavedPosts() {
    const notification = useNotificationStore();
    const authenSession = getSession();
    const [isDeleteRoomLike, setIsDeleteRoomLike] = useState(false);
    const [isDeleteviewingAppointment, setIsDeleteViewingAppointment] = useState(false);
    const [roomLike, setRoomLike] = useState<RoomLike | undefined>(undefined);
    const [viewingAppointment, setViewingAppointment] = useState<ViewingAppointments| undefined>(undefined)

    // Thay bằng danh sách phòng đã lưu từ API của bạn
    const { data, isLoading, error, refetch } = useFetch<RoomLikeList>({
        url: `room-likes/user/${authenSession?.user?.id}`,
        key: ["/get-rooms-likes-by-user", authenSession?.user?.id ?? ""],
    });

    const { data: dataViewingAppointment, refetch: refetchViewingAppointment } = useFetch<ViewingAppointments[]>({
        url: "viewing-appointments/get-viewing-appointment",
        key: ["get-viewing-appointment", authenSession?.user?.id ?? ""],
    });

    const { mutate, isPending } = useMutationRequest({
        key: ["room-likes-delete"],
        url: `room-likes/${authenSession?.user?.id}/${roomLike?.room_id}`,
        method: "delete",
        options: {
            onSuccess: async () => {
                notification.updateState({
                    message: "Xóa thành công",
                    type: "success",
                    open: true,
                });

                await refetch();
                onCloseDeleteRoomLike();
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

    const { mutate: mutateViewingAppointment, isPending: isPendingViewingAppointment } = useMutationRequest({
        key: ["viewing-appointments-delete"],
        url: `viewing-appointments/${viewingAppointment?.id}`,
        method: "delete",
        options: {
            onSuccess: async () => {
                notification.updateState({
                    message: "Xóa thành công",
                    type: "success",
                    open: true,
                });

                await refetchViewingAppointment();
                onCloseDeleteViewingAppointment();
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

    if (isLoading) {
        <Loading />;
    }

    const onCloseDeleteRoomLike = () => {
        setIsDeleteRoomLike(false);
    };

    const onCloseDeleteViewingAppointment = () => {
        setIsDeleteViewingAppointment(false);
    };

    const onConfirmDeleteRoomLike = () => {
        mutate()
    };

    const onConfirmDeleteViewingAppointment = () => {
        mutateViewingAppointment()
    };

    const onChooseRoomLike = (room: RoomLike) => {
        setRoomLike(room)
        setIsDeleteRoomLike(true);
    }

    const onChooseViewingAppointment = (viewingAppointment: ViewingAppointments) => {
        setViewingAppointment(viewingAppointment)
        setIsDeleteViewingAppointment(true);
    }

    return (
        <div className="space-y-6 my-5">
            {/* HEADER */}
            {(data ?? [])?.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-50 mx-3">
                            <Heart className="size-5 text-[#ff5722]" />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-neutral-800">
                                Tin đã lưu
                            </h1>
                            <p className="mt-1 text-sm text-neutral-500">
                                Quản lý những phòng trọ bạn yêu thích
                            </p>
                        </div>
                    </div>

                    {(data ?? [])?.length > 0 && (
                        <span className="rounded-full bg-orange-50 px-3 py-1.5 text-sm font-semibold text-[#ff5722]">
                            {(data ?? []).length} tin đã lưu
                        </span>
                    )}
                </div>
            )}

            {/* LIST */}
            {(data ?? [])?.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:grid-cols-4 px-5">
                    {(data ?? []).map((item) => (
                        <ListingGridCard key={item.room_id} room={item.rooms} isLike onDelete={() => onChooseRoomLike(item)} />
                    ))}
                </div>
            ) : (
                /* EMPTY STATE */
                <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white px-6 py-12 text-center shadow-sm">
                    <div className="relative">
                        <div className="grid size-24 place-items-center rounded-full bg-orange-50">
                            <div className="grid size-16 place-items-center rounded-full bg-orange-100">
                                <Heart
                                    className="size-8 text-[#ff5722]"
                                    strokeWidth={1.7}
                                />
                            </div>
                        </div>

                        <span className="absolute -right-1 -top-1 grid size-8 place-items-center rounded-full border-4 border-white bg-neutral-100">
                            <Plus className="size-3.5 text-neutral-500" />
                        </span>
                    </div>

                    <h2 className="mt-6 text-lg font-bold text-neutral-800">
                        Chưa có tin đăng yêu thích
                    </h2>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-500">
                        Những phòng trọ bạn lưu sẽ xuất hiện tại đây. Hãy khám
                        phá và tìm cho mình một nơi ở phù hợp nhé!
                    </p>

                    <Link
                        to="/danh-sach"
                        className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#ff5722] px-6 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#e64d1d] hover:shadow-md"
                    >
                        Khám phá phòng trọ
                        <ArrowRight className="size-4" />
                    </Link>

                    <p className="mt-4 text-xs text-neutral-400">
                        Lưu tin đăng để dễ dàng tìm lại sau này
                    </p>
                </div>
            )}

            <DeleteConfirmModal
                open={isDeleteRoomLike}
                onClose={onCloseDeleteRoomLike}
                onConfirm={onConfirmDeleteRoomLike}
                description="Bạn có chắc chắn muốn xoá phòng này không?"
                itemName={roomLike?.rooms?.title}
                loading={isPending}
            />

            <DeleteConfirmModal
                open={isDeleteviewingAppointment}
                onClose={onCloseDeleteViewingAppointment}
                onConfirm={onConfirmDeleteViewingAppointment}
                description="Bạn có chắc chắn muốn xoá lịch hẹn này không?"
                itemName={viewingAppointment?.rooms?.title}
                loading={isPendingViewingAppointment}
            />

            {/* HEADER */}
            {(dataViewingAppointment ?? [])?.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-50 mx-3">
                            <ClipboardClock className="size-5 text-[#ff5722]" />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-neutral-800">
                                Lịch hẹn
                            </h1>
                        </div>
                    </div>

                    {(dataViewingAppointment ?? [])?.length > 0 && (
                        <span className="rounded-full bg-orange-50 px-3 py-1.5 text-sm font-semibold text-[#ff5722]">
                            {(dataViewingAppointment ?? []).length} tin đã lưu
                        </span>
                    )}
                </div>
            )}

            {/* LIST */}
            {(dataViewingAppointment ?? [])?.length > 0 ? (
                <div className="grid grid-cols-3 px-5 gap-3">
                    {(dataViewingAppointment ?? []).map((item) => (
                        <ViewingAppointmentCard
                            key={item.id}
                            appointment={item}
                            onChooseDelete={() => onChooseViewingAppointment(item)}
                        />
                    ))}
                </div>
            ) : (
                /* EMPTY STATE */
                <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white px-6 py-12 text-center shadow-sm">
                    <div className="relative">
                        <div className="grid size-24 place-items-center rounded-full bg-orange-50">
                            <div className="grid size-16 place-items-center rounded-full bg-orange-100">
                                <Heart
                                    className="size-8 text-[#ff5722]"
                                    strokeWidth={1.7}
                                />
                            </div>
                        </div>

                        <span className="absolute -right-1 -top-1 grid size-8 place-items-center rounded-full border-4 border-white bg-neutral-100">
                            <Plus className="size-3.5 text-neutral-500" />
                        </span>
                    </div>

                    <h2 className="mt-6 text-lg font-bold text-neutral-800">
                        Chưa có lịch hẹn
                    </h2>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-500">
                        Những lịch hẹn sẽ xuất hiện tại đây. Hãy khám phá và tìm
                        cho mình một nơi ở phù hợp nhé!
                    </p>

                    <Link
                        to="/danh-sach"
                        className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#ff5722] px-6 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#e64d1d] hover:shadow-md"
                    >
                        Khám phá phòng trọ
                        <ArrowRight className="size-4" />
                    </Link>

                    <p className="mt-4 text-xs text-neutral-400">
                        Lưu tin đăng để dễ dàng tìm lại sau này
                    </p>
                </div>
            )}
        </div>
    );
}
