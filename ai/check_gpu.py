"""Verify NVIDIA GPU detection, CUDA execution, FP16 matmul, and a tiny PyTorch training step."""
import json
import torch


def main() -> None:
    cuda_ok = torch.cuda.is_available()
    info = {
        "torch_version": torch.__version__,
        "cuda_available": cuda_ok,
        "cuda_version": torch.version.cuda,
        "device_count": torch.cuda.device_count() if cuda_ok else 0,
    }
    if not cuda_ok:
        print(json.dumps(info, indent=2))
        raise SystemExit("CUDA is not available in this Python environment.")

    props = torch.cuda.get_device_properties(0)
    info["gpu_name"] = props.name
    info["total_vram_mb"] = round(props.total_memory / (1024 ** 2), 1)

    # 1. GPU Matrix Multiplication + FP16 autocast test
    a = torch.randn(512, 512, device="cuda")
    b = torch.randn(512, 512, device="cuda")
    with torch.amp.autocast("cuda", dtype=torch.float16):
        c = a @ b
    torch.cuda.synchronize()
    info["matmul_shape"] = list(c.shape)
    info["matmul_dtype"] = str(c.dtype)

    # 2. Tiny PyTorch training step on GPU
    model = torch.nn.Linear(16, 1).cuda()
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    x = torch.randn(8, 16, device="cuda")
    y = torch.randn(8, 1, device="cuda")
    opt.zero_grad()
    loss = torch.nn.functional.mse_loss(model(x), y)
    loss.backward()
    opt.step()
    torch.cuda.synchronize()
    info["tiny_train_loss"] = round(float(loss.item()), 6)
    torch.cuda.empty_cache()

    print(json.dumps(info, indent=2))


if __name__ == "__main__":
    main()
