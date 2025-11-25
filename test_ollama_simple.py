import requests
import json

# 测试Ollama服务是否正常工作
def test_ollama_service():
    url = "http://localhost:11434/api/generate"
    headers = {"Content-Type": "application/json"}
    data = {
        "model": "qwen3:0.6b",
        "prompt": "你好，Ollama！",
        "stream": False
    }
    
    try:
        print("正在测试Ollama服务连接...")
        response = requests.post(url, json=data, headers=headers, timeout=60)
        
        print(f"响应状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"模型返回结果: {result.get('response', '')}")
            print("Ollama服务连接成功！")
        else:
            print(f"Ollama服务连接失败，状态码: {response.status_code}")
            print(f"响应内容: {response.text}")
    except requests.exceptions.Timeout:
        print("请求超时，请检查Ollama服务是否正常运行")
    except requests.exceptions.ConnectionError:
        print("无法连接到Ollama服务，请检查服务是否启动或网络连接是否正常")
    except Exception as e:
        print(f"测试失败: {str(e)}")

if __name__ == "__main__":
    test_ollama_service()